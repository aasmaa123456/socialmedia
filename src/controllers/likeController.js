const { Like, Post, Comment } = require('../models');

exports.toggleLike = async (req, res) => {
    try {
        const { id } = req.params; // Can be postId or commentId logic
        const { type } = req.query; // 'post' or 'comment'

        if (!['post', 'comment'].includes(type)) {
            return res.status(400).json({ message: 'Invalid like type. Use ?type=post or ?type=comment' });
        }

        const userId = req.user.id;
        let whereClause = { userId };

        if (type === 'post') {
            whereClause.postId = id;
            // Check if post exists
            const post = await Post.findByPk(id);
            if (!post) return res.status(404).json({ message: 'Post not found' });
        } else {
            whereClause.commentId = id;
            // Check if comment exists
            const comment = await Comment.findByPk(id);
            if (!comment) return res.status(404).json({ message: 'Comment not found' });
        }

        const existingLike = await Like.findOne({ where: whereClause });

        if (existingLike) {
            await existingLike.destroy();
            return res.json({ message: 'Unliked', liked: false });
        } else {
            await Like.create(whereClause);
            return res.json({ message: 'Liked', liked: true });
        }

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getLikes = async (req, res) => {
    try {
        const { id } = req.params;
        const { type } = req.query;

        if (!['post', 'comment'].includes(type)) {
            return res.status(400).json({ message: 'Invalid like type' });
        }

        let whereClause = {};
        if (type === 'post') whereClause.postId = id;
        else whereClause.commentId = id;

        const count = await Like.count({ where: whereClause });
        res.json({ count });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
