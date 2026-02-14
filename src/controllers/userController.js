const User = require('../models/User');
const bcrypt = require('bcrypt');

// Get user details by ID
exports.getUserDetails = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.userId, {
            attributes: { exclude: ['password'] }
        });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Get all users
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Update user details
exports.updateUserDetails = async (req, res) => {
    try {
        // Ensure user is updating their own profile
        if (req.user.id != req.params.userId) {
            return res.status(403).json({ message: 'Not authorized to update this profile' });
        }

        const { username, email, bio, profilePicture, password } = req.body;
        const user = await User.findByPk(req.params.userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update fields if provided
        if (username) user.username = username;
        if (email) user.email = email;
        if (bio) user.bio = bio;
        if (profilePicture) user.profilePicture = profilePicture;
        if (password) {
            // Password hashing is handled by the model hook
            user.password = password;
        }

        await user.save();

        // Return user without password
        const updatedUser = user.toJSON();
        delete updatedUser.password;

        res.json({ message: 'User updated successfully', user: updatedUser });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
