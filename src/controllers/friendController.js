const { Friendship, User } = require('../models');
const { Op } = require('sequelize');

exports.getFriends = async (req, res) => {
    try {
        const userId = req.user.id;
        // Find accepted friendships where user is requester or addressee
        const friendships = await Friendship.findAll({
            where: {
                status: 'accepted',
                [Op.or]: [{ requesterId: userId }, { addresseeId: userId }]
            },
            include: [
                { model: User, as: 'Requester', attributes: ['id', 'username', 'profilePicture'] },
                { model: User, as: 'Addressee', attributes: ['id', 'username', 'profilePicture'] }
            ]
        });

        // Map to get the *other* user
        const friends = friendships.map(f => {
            if (f.requesterId === userId) return f.Addressee;
            return f.Requester;
        });

        res.json(friends);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getPendingRequests = async (req, res) => {
    try {
        const requests = await Friendship.findAll({
            where: {
                addresseeId: req.user.id,
                status: 'pending'
            },
            include: [
                { model: User, as: 'Requester', attributes: ['id', 'username', 'profilePicture'] }
            ]
        });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.toggleFriendship = async (req, res) => {
    try {
        const friendId = parseInt(req.params.friendId);
        const userId = req.user.id;

        if (userId === friendId) {
            return res.status(400).json({ message: 'Cannot add yourself' });
        }

        // Check if friendship exists
        const friendship = await Friendship.findOne({
            where: {
                [Op.or]: [
                    { requesterId: userId, addresseeId: friendId },
                    { requesterId: friendId, addresseeId: userId }
                ]
            }
        });

        if (friendship) {
            // If pending or accepted, remove it (toggle off/cancel/unfriend)
            // Note: Ideally 'toggle' might mean request if none, cancel if pending. 
            // If accepted, it means unfriend. 
            // User requirements: "Toggle friendship with another user."
            await friendship.destroy();
            return res.json({ message: 'Friendship removed/cancelled', status: 'none' });
        } else {
            // Create request
            await Friendship.create({
                requesterId: userId,
                addresseeId: friendId,
                status: 'pending'
            });
            return res.json({ message: 'Friend request sent', status: 'pending' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.respondToRequest = async (req, res) => {
    try {
        const friendId = parseInt(req.params.friendId); // The requester
        const userId = req.user.id; // The addressee (current user)
        const { action } = req.body; // 'accept' or 'reject'

        const friendship = await Friendship.findOne({
            where: {
                requesterId: friendId,
                addresseeId: userId,
                status: 'pending'
            }
        });

        if (!friendship) {
            return res.status(404).json({ message: 'Friend request not found' });
        }

        if (action === 'accept') {
            friendship.status = 'accepted';
            await friendship.save();
            return res.json({ message: 'Friend request accepted' });
        } else if (action === 'reject') {
            friendship.status = 'rejected';
            await friendship.save(); // or destroy? keeping rejected record could be useful but requirements imply just accept/reject. 
            // often rejected requests are just deleted or marked rejected so they can't spam.
            // let's just save as rejected for now.
            return res.json({ message: 'Friend request rejected' });
        } else {
            return res.status(400).json({ message: 'Invalid action' });
        }

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
