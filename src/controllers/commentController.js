const { Comment, User, Post } = require('../models');

exports.addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const { postId } = req.params;

        const post = await Post.findByPk(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const comment = await Comment.create({
            content,
            postId,
            userId: req.user.id
        });

        const commentWithUser = await Comment.findByPk(comment.id, {
            include: [{ model: User, attributes: ['username', 'profilePicture'] }]
        });

        res.status(201).json(commentWithUser);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getCommentsByPost = async (req, res) => {
    try {
        const comments = await Comment.findAll({
            where: { postId: req.params.postId },
            include: [{ model: User, attributes: ['username', 'profilePicture'] }],
            order: [['createdAt', 'ASC']]
        });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findByPk(req.params.commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        if (comment.userId !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await comment.destroy();
        res.json({ message: 'Comment deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updateComment = async (req, res) => {
    try {
        const { content } = req.body;
        const comment = await Comment.findByPk(req.params.commentId);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        if (comment.userId !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        comment.content = content || comment.content;
        await comment.save();

        res.json(comment);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
