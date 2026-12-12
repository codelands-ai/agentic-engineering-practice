/**
 * @description Logs an error and sends it to the client as a JSON response using the error's status code.
 *
 * @param {Error & {status?: number}} err - The error raised by a route or service.
 * @param {import('express').Request} req - Express request.
 * @param {import('express').Response} res - Express response.
 * @param {import('express').NextFunction} next - Next middleware (unused, required for Express to treat this as an error handler).
 * @returns {void} Nothing; sends the JSON error response.
 */
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
}

module.exports = { errorHandler };
