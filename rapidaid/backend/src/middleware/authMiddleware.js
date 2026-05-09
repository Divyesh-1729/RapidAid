const jwt = require('jsonwebtoken');
const { AuthenticationError } = require('../errors');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return next(new AuthenticationError('No token provided'));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return next(new AuthenticationError('Token expired'));
    return next(new AuthenticationError('Invalid token'));
  }
};

