export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
}

export function errorHandler(err, req, res, _next) {
  const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
  const message =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error while communicating with Google Sheets.'
      : err?.message || 'Unexpected server error';

  if (status >= 500) {
    console.error('[API Error]', err);
  }

  res.status(status).json({
    error: status >= 500 ? 'Internal Server Error' : 'Request Error',
    message,
    ...(err?.details ? { details: err.details } : {}),
  });
}
