const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const controller = require('../controllers/hospitalController');
const validateRequest = require('../middleware/validateRequest');
const { nearbyHospitalsValidator } = require('../validators/hospitalValidators');

const router = express.Router();

router.get('/', authMiddleware, controller.listHospitals);
router.get('/nearby', authMiddleware, nearbyHospitalsValidator, validateRequest, controller.nearbyHospitals);

module.exports = router;

