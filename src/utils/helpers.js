const { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } = require('./constants');

/**
 * @description Converts a date string into an ISO 8601 string.
 *
 * @param {string} [dateStr] - A date string parseable by `new Date()`.
 * @returns {string|null} The ISO 8601 string, or null if the input is empty or invalid.
 */
function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * @description Converts a string into a URL-friendly slug: lowercased, whitespace replaced by hyphens,
 * and characters other than word characters and hyphens removed.
 *
 * @param {string} str - The string to slugify.
 * @returns {string} The slugified string.
 */
function slugify(str) {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
}

/**
 * @description Shortens a string to a maximum length, appending "..." if it was cut.
 *
 * @param {string} str - The string to truncate.
 * @param {number} len - Maximum number of characters to keep before the ellipsis.
 * @returns {string} The original value if it is falsy or within `len`, otherwise the truncated string with "..." appended.
 */
function truncate(str, len) {
  if (!str || str.length <= len) return str;
  return str.slice(0, len) + '...';
}

/**
 * @description Builds pagination metadata for a list response.
 *
 * @param {number} total - Total number of items available.
 * @param {number} page - Current page number.
 * @param {number} pageSize - Number of items per page.
 * @returns {{total: number, page: number, pageSize: number, totalPages: number}} Pagination metadata including the computed total page count.
 */
function buildPaginationMeta(total, page, pageSize) {
  return {
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize)
  };
}

/**
 * @description Parses a base-10 integer, returning a fallback if the result is NaN.
 *
 * @param {*} val - The value to parse.
 * @param {number} fallback - Value returned when parsing fails.
 * @returns {number} The parsed integer, or `fallback` if parsing fails.
 */
function parseIntSafe(val, fallback) {
  const n = parseInt(val, 10);
  return isNaN(n) ? fallback : n;
}

/**
 * @description Builds a standard error response body.
 *
 * @param {string} message - Error message.
 * @param {string|number} [code] - Optional error code.
 * @returns {{error: string, code: (string|number|undefined)}} The error response object.
 */
function formatError(message, code) {
  return { error: message, code };
}

/**
 * @description Converts page and page-size inputs into SQL-style limit/offset values, defaulting the page to 1 and capping the page size at MAX_PAGE_SIZE.
 *
 * @param {number|string} [page] - 1-based page number.
 * @param {number|string} [pageSize] - Requested number of items per page.
 * @returns {{limit: number, offset: number}} The limit and offset to use in a query.
 */
function paginate(page, pageSize) {
  const p = Math.max(1, parseInt(page) || 1);
  const ps = Math.min(MAX_PAGE_SIZE, parseInt(pageSize) || DEFAULT_PAGE_SIZE);
  return { limit: ps, offset: (p - 1) * ps };
}

module.exports = { formatDate, slugify, truncate, buildPaginationMeta, parseIntSafe, formatError, paginate };
