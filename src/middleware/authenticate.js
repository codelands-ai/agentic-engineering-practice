// TODO: replace with real JWT validation

/**
 * @description Allows the request through only if its `x-api-key` header matches the configured API key.
 *
 * @param {import('express').Request} req - Express request.
 * @param {import('express').Response} res - Express response; receives a 401 JSON error on failure.
 * @param {import('express').NextFunction} next - Called when the key is valid.
 * @returns {void} Nothing; either calls `next()` or sends a 401 response.
 */
function authenticate(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  if (apiKey === (process.env.API_KEY || 'dev-key')) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

module.exports = { authenticate };
