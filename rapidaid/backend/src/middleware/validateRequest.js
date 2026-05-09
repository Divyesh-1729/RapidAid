const { validationResult } = require('express-validator');
const { ValidationError } = require('../errors');

module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const first = result.array({ onlyFirstError: true })[0];
  return next(new ValidationError(first.msg || 'Validation failed'));
};

