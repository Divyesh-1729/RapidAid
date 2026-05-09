const { param } = require('express-validator');

const tripMessagesValidator = [param('tripId').isMongoId().withMessage('Invalid trip id')];

module.exports = { tripMessagesValidator };

