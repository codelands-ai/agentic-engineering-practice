/**
 * @description Checks whether a value looks like a valid email address (non-whitespace local part, "@", domain with a dot).
 *
 * @param {string} email - The email address to test.
 * @returns {boolean} True if the email matches the expected format, otherwise false.
 */
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * @description Checks whether a value is a string containing at least one non-whitespace character.
 *
 * @param {*} val - The value to test.
 * @returns {boolean} True if the value is a non-blank string, otherwise false.
 */
function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

module.exports = { validateEmail, isNonEmptyString };
