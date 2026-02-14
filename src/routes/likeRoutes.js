const express = require('express');
const router = express.Router();
const likeController = require('../controllers/likeController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/:id', authMiddleware, likeController.getLikes);
router.post('/toggle/:id', authMiddleware, likeController.toggleLike);

module.exports = router;
