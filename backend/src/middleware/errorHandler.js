// errorHandler.js - Central Express error handling middleware
export function errorHandler(err, req, res, next) { // eslint-disable-line
  console.error('Error:', err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Server Error' });
}
