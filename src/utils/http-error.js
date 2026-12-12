/**
 * @description Creates an Error carrying an HTTP status code, for the error-handling middleware to use.
 *
 * @param {number} status - HTTP status code (e.g. 404).
 * @param {string} message - Human-readable error message.
 * @returns {Error & {status: number}} An Error object with a `status` property.
 */
function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = { createHttpError };
