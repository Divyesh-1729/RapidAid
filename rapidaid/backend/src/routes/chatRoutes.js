const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getTripMessages } = require('../controllers/chatController');
const validateRequest = require('../middleware/validateRequest');
const { tripMessagesValidator } = require('../validators/chatValidators');

const router = express.Router();

router.get('/:tripId/messages', authMiddleware, tripMessagesValidator, validateRequest, getTripMessages);

module.exports = router;

