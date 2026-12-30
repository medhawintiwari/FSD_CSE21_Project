import { ZodError } from 'zod';
import mongoose from 'mongoose';

export function notFound(_req, res) {
  res.status(404).json({ message: 'API endpoint not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const message = err.issues.map((i) => i.message).join(' ');
    return res.status(400).json({ message, errors: err.issues });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(' ');
    return res.status(400).json({ message });
  }

  if (err && err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ message: `An account with that ${field} already exists.` });
  }

  const status = err.status || err.statusCode || 500;
  const message = status >= 500 ? 'Internal server error.' : err.message;
  if (process.env.NODE_ENV !== 'test' && status >= 500) {
    console.error('[server error]', err);
  }
  res.status(status).json({ message });
}
