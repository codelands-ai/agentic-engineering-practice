const usersQueries = require('../db/queries/users-queries');
const { sendEmail } = require('../utils/send-email');
const { validateEmail, isNonEmptyString } = require('../utils/validation');
const { createHttpError } = require('../utils/http-error');

/**
 * @description Returns all users.
 * @returns {Object[]} All users, newest first.
 */
function listUsers() {
  return usersQueries.findAll();
}

/**
 * @description Returns a user, or throws a 404 if they do not exist.
 *
 * @param {number} id - ID of the user.
 * @returns {Object} The user row.
 */
function getUserById(id) {
  const user = usersQueries.findById(id);
  if (!user) throw createHttpError(404, 'User not found');
  return user;
}

/**
 * @description Validates and creates a user, then sends them a welcome email.
 *
 * @param {string} name - User's display name (required).
 * @param {string} email - User's unique, valid email address (required).
 * @returns {Promise<Object>} The newly created user.
 */
async function createUser(name, email) {
  if (!name || !isNonEmptyString(name)) throw createHttpError(400, 'name is required');
  if (!email || !isNonEmptyString(email)) throw createHttpError(400, 'email is required');
  if (!validateEmail(email)) throw createHttpError(400, 'Invalid email address');

  let user;
  try {
    user = usersQueries.insert(name, email);
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      throw createHttpError(409, 'email already exists');
    }
    throw err;
  }

  await sendEmail({
    to: user.email,
    subject: 'Welcome to Taskr!',
    body: `Hi ${user.name}, your account is ready. Start managing your tasks at taskr.io.`
  });

  return user;
}

/**
 * @description Applies a partial update to a user, or throws a 404 if they do not exist.
 *
 * @param {number} id - ID of the user.
 * @param {Object} data - Fields to change; omitted fields keep their current value.
 * @param {string} [data.name] - New display name.
 * @param {string} [data.email] - New email address.
 * @returns {Object} The updated user.
 */
function updateUser(id, data) {
  const existing = usersQueries.findById(id);
  if (!existing) throw createHttpError(404, 'User not found');
  const name = data.name !== undefined ? data.name : existing.name;
  const email = data.email !== undefined ? data.email : existing.email;
  return usersQueries.update(id, name, email);
}

/**
 * @description Deletes a user, or throws a 404 if they do not exist.
 *
 * @param {number} id - ID of the user.
 * @returns {{deleted: boolean}} A confirmation object with `deleted: true`.
 */
function deleteUser(id) {
  if (usersQueries.remove(id) === 0) throw createHttpError(404, 'User not found');
  return { deleted: true };
}

module.exports = { listUsers, getUserById, createUser, updateUser, deleteUser };
