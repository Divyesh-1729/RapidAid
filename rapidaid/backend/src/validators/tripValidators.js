const { body, param } = require('express-validator');

const tripIdParamValidator = [param('tripId').isMongoId().withMessage('Invalid trip id')];

const submitReportValidator = [
  ...tripIdParamValidator,
  body('patientCondition').notEmpty().withMessage('patientCondition is required'),
  body('criticality')
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid criticality'),
  body('emergencyNotes').optional().isString(),
  body('observations').optional().isString(),
];

module.exports = { tripIdParamValidator, submitReportValidator };

