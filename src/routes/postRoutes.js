const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/all', authMiddleware, postController.getAllPosts);
router.post('/', authMiddleware, postController.createPost);
router.get('/user/:userId', authMiddleware, postController.getUserPosts); // Using clearer path
router.get('/:postId', authMiddleware, postController.getPostById);
router.delete('/:postId', authMiddleware, postController.deletePost);
router.put('/:postId', authMiddleware, postController.updatePost);

module.exports = router;
