const { Post, User } = require('../models');

exports.createPost = async (req, res) => {
    try {
        const { content, imageUrl } = req.body;
        const post = await Post.create({
            content,
            imageUrl,
            userId: req.user.id
        });
        res.status(201).json(post);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.findAll({
            include: [{ model: User, attributes: ['username', 'profilePicture'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(posts);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.postId, {
            include: [{ model: User, attributes: ['username', 'profilePicture'] }]
        });
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.json(post);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getUserPosts = async (req, res) => { // Assuming typical route /posts/user/:userId or handled via query
    // Wait, the requirement said /api/posts/ (specific user posts). It might be filtered.
    // Re-reading requirements: "/api/posts/: Retrieve all posts for a specific user" -> this seems ambiguous if it conflicts with create.
    // Let's check the user request: "/api/posts/: Retrieve all posts for a specific user to display on their profile page."
    // Likely meant /api/posts/user/:userId or similar. I'll stick to a clearer path like /api/posts/user/:userId
    try {
        const posts = await Post.findAll({
            where: { userId: req.params.userId }, // This assumes the route param is userId
            include: [{ model: User, attributes: ['username', 'profilePicture'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(posts);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check authorization
        if (post.userId !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await post.destroy();
        res.json({ message: 'Post deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updatePost = async (req, res) => {
    try {
        const { content, imageUrl } = req.body;
        const post = await Post.findByPk(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.userId !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        post.content = content || post.content;
        post.imageUrl = imageUrl || post.imageUrl;
        await post.save();

        res.json(post);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
