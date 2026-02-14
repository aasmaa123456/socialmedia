const { Otp, User } = require('../models');
const bcrypt = require('bcrypt');

exports.sendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        // Check if user exists
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: 'User with this email does not exist' });
        }

        // Generate 6 digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60000); // 10 minutes

        // Save to DB
        await Otp.create({ email, otp, expiresAt });

        // In a real app, send via email. Here we just log it.
        console.log(`OTP for ${email}: ${otp}`);

        res.json({ message: 'OTP sent successfully (check console for mock)' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const record = await Otp.findOne({
            where: { email, otp },
            order: [['createdAt', 'DESC']]
        });

        if (!record) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        if (new Date() > record.expiresAt) {
            return res.status(400).json({ message: 'OTP expired' });
        }

        res.json({ message: 'OTP verified successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        // Verify OTP again to be sure (or use a token from verify step in a stateless API)
        // For simplicity, we verify OTP inline.
        const record = await Otp.findOne({
            where: { email, otp },
            order: [['createdAt', 'DESC']]
        });

        if (!record) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        if (new Date() > record.expiresAt) {
            return res.status(400).json({ message: 'OTP expired' });
        }

        // Update password
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Note: User model hook hashes this
        user.password = newPassword;
        await user.save();

        // Invalidate OTP (optional)
        await record.destroy();

        res.json({ message: 'Password reset successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
