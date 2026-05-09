const { body } = require('express-validator');

const updateProfileValidator = [
  body('name').optional().isString().trim(),
  body('phone').optional().isString().trim(),
  body('bloodGroup').optional().isString(),
  body('allergies').optional().isArray(),
  body('emergencyContacts').optional().isArray(),
  body('address').optional().isString(),
];

module.exports = { updateProfileValidator };

