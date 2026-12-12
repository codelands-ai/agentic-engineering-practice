/**
 * @description Logs the timestamp, method and URL of each incoming request.
 *
 * @param {import('express').Request} req - Express request.
 * @param {import('express').Response} res - Express response (unused).
 * @param {import('express').NextFunction} next - Called to continue request handling.
 * @returns {void} Nothing.
 */
function requestLogger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
}

module.exports = { requestLogger };
