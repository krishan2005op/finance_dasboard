import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

function formatValidationErrors(err) {
  if (err.name === 'ValidationError') {
    return Object.values(err.errors).map((e) => e.message);
  }
  return null;
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details ?? null;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Validation failed';
    details = formatValidationErrors(err);
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'Invalid identifier';
  } else if (err.code === 11000) {
    status = 409;
    message = 'Duplicate key';
    const key = Object.keys(err.keyPattern || {})[0];
    details = key ? { field: key } : null;
  }

  if (status === 500 && process.env.NODE_ENV !== 'development') {
    message = 'Internal server error';
  }

  const body = { success: false, message };
  if (details) body.details = details;

  res.status(status).json(body);
}

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
