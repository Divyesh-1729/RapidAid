const { query } = require('express-validator');

const nearbyHospitalsValidator = [
  query('lng').isFloat().withMessage('lng is required'),
  query('lat').isFloat().withMessage('lat is required'),
  query('radius').optional().isFloat({ min: 0.1 }).withMessage('radius must be positive'),
];

module.exports = { nearbyHospitalsValidator };

