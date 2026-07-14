const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('./errorHandler');

// Verify JWT and attach user to req
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return next(new AppError('Not authenticated. Please log in.', 401));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return next(new AppError('User no longer exists.', 401));

    req.user = user;
    next();
  } catch (err) {
    next(new AppError('Invalid or expired token.', 401));
  }
};

// Like protect but doesn't reject unauthenticated requests
const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user) req.user = user;
    }
  } catch (_) {
    // Invalid token — treat as guest; do not error
  }
  next();
};

// Must be used after protect
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  next(new AppError('Admin access required.', 403));
};

module.exports = { protect, optionalAuth, adminOnly };