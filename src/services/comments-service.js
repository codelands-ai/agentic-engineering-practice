const commentsQueries = require('../db/queries/comments-queries');
const tasksQueries = require('../db/queries/tasks-queries');
const usersQueries = require('../db/queries/users-queries');
const { isNonEmptyString } = require('../utils/validation');
const { createHttpError } = require('../utils/http-error');

/**
 * @description Throws a 404 error if the given task does not exist.
 *
 * @param {number|string} taskId - ID of the task.
 * @returns {void} Nothing.
 */
function assertTaskExists(taskId) {
  if (!tasksQueries.findById(taskId)) throw createHttpError(404, 'Task not found');
}

/**
 * @description Returns all comments on a task after confirming the task exists.
 *
 * @param {number|string} taskId - ID of the task.
 * @returns {Object[]} The comments on the task, oldest first.
 */
function listComments(taskId) {
  assertTaskExists(taskId);
  return commentsQueries.findByTaskId(taskId);
}

/**
 * @description Validates and creates a comment on a task.
 *
 * @param {number|string} taskId - ID of the task.
 * @param {Object} data - Comment data from the request body.
 * @param {number|string} data.user_id - ID of the comment author.
 * @param {string} data.body - Text of the comment.
 * @returns {Object} The newly created comment.
 */
function createComment(taskId, { user_id, body }) {
  assertTaskExists(taskId);
  if (!body || !isNonEmptyString(body)) throw createHttpError(400, 'body is required');
  if (!user_id) throw createHttpError(400, 'user_id is required');
  if (!usersQueries.findById(parseInt(user_id))) throw createHttpError(400, 'user not found');
  return commentsQueries.insert(taskId, parseInt(user_id), body);
}

module.exports = { listComments, createComment };
