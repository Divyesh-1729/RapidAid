const { query } = require('express-validator');

const nearbyEmergenciesValidator = [
  query('lng').isFloat().withMessage('lng is required'),
  query('lat').isFloat().withMessage('lat is required'),
];

module.exports = { nearbyEmergenciesValidator };

