const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { updateProfile } = require('../controllers/userController');
const validateRequest = require('../middleware/validateRequest');
const { updateProfileValidator } = require('../validators/userValidators');

const router = express.Router();

router.put('/profile', authMiddleware, updateProfileValidator, validateRequest, updateProfile);

module.exports = router;

