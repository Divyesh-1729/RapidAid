const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { nearbyEmergencies } = require('../controllers/cfrController');
const validateRequest = require('../middleware/validateRequest');
const { nearbyEmergenciesValidator } = require('../validators/cfrValidators');

const router = express.Router();

router.get(
  '/nearby',
  authMiddleware,
  requireRole('cfr_responder'),
  nearbyEmergenciesValidator,
  validateRequest,
  nearbyEmergencies
);

module.exports = router;

