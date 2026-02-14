const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/get-details/:userId', authMiddleware, userController.getUserDetails);
router.get('/get-all-details', authMiddleware, userController.getAllUsers);
router.put('/update-details/:userId', authMiddleware, userController.updateUserDetails);

module.exports = router;
