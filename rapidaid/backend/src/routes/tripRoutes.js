const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const tripController = require('../controllers/tripController');
const validateRequest = require('../middleware/validateRequest');
const { tripIdParamValidator, submitReportValidator } = require('../validators/tripValidators');

const router = express.Router();

router.get('/active', authMiddleware, requireRole('patient'), tripController.getPatientActiveTrip);
router.get('/history', authMiddleware, requireRole('patient'), tripController.getPatientTripHistory);
router.get('/driver/active', authMiddleware, requireRole('driver'), tripController.getDriverActiveTrip);
router.get('/driver/history', authMiddleware, requireRole('driver'), tripController.getDriverHistory);
router.get('/:tripId', authMiddleware, tripIdParamValidator, validateRequest, tripController.getTripById);
router.post(
  '/:tripId/report',
  authMiddleware,
  requireRole('driver'),
  submitReportValidator,
  validateRequest,
  tripController.submitTripReport
);

module.exports = router;

