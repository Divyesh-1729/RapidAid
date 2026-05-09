class ApiError extends Error {
  constructor(statusCode, message, errorType = 'ApiError') {
    super(message);
    this.statusCode = statusCode;
    this.errorType = errorType;
    this.isOperational = true;
  }
}

class ValidationError extends ApiError {
  constructor(message) {
    super(400, message, 'ValidationError');
  }
}

class AuthenticationError extends ApiError {
  constructor(message = 'Authentication failed') {
    super(401, message, 'AuthenticationError');
  }
}

class AuthorizationError extends ApiError {
  constructor(message = 'Access denied') {
    super(403, message, 'AuthorizationError');
  }
}

class NotFoundError extends ApiError {
  constructor(message = 'Resource not found') {
    super(404, message, 'NotFoundError');
  }
}

class SocketError extends ApiError {
  constructor(message) {
    super(400, message, 'SocketError');
  }
}

class RedisError extends ApiError {
  constructor(message = 'Cache service unavailable') {
    super(503, message, 'RedisError');
  }
}

class DatabaseError extends ApiError {
  constructor(message = 'Database operation failed') {
    super(500, message, 'DatabaseError');
  }
}

class GeolocationError extends ApiError {
  constructor(message = 'Geolocation service failed') {
    super(422, message, 'GeolocationError');
  }
}

module.exports = {
  ApiError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  SocketError,
  RedisError,
  DatabaseError,
  GeolocationError,
};

