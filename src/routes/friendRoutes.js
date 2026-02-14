const express = require('express');
const router = express.Router();
const friendController = require('../controllers/friendController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/get-friends/:userId', authMiddleware, friendController.getFriends);


router.get('/get-pending-requests', authMiddleware, friendController.getPendingRequests);
router.post('/toggle-friendship/:friendId', authMiddleware, friendController.toggleFriendship);
router.post('/response-to-request/:friendId', authMiddleware, friendController.respondToRequest);

module.exports = router;
