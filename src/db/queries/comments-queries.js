const { db } = require('../connection');

/**
 * @description Fetches all comments on a task, oldest first, including each author's name.
 *
 * @param {number} taskId - ID of the task.
 * @returns {Object[]} The comment rows with a `user_name` column.
 */
function findByTaskId(taskId) {
  return db.prepare(
    'SELECT c.*, u.name as user_name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.task_id = ? ORDER BY c.created_at ASC'
  ).all(taskId);
}

/**
 * @description Fetches a single comment by ID, including the author's name.
 *
 * @param {number} id - ID of the comment.
 * @returns {Object|undefined} The comment row, or undefined if none exists.
 */
function findById(id) {
  return db.prepare(
    'SELECT c.*, u.name as user_name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?'
  ).get(id);
}

/**
 * @description Inserts a new comment on a task and returns the stored row.
 *
 * @param {number} taskId - ID of the task being commented on.
 * @param {number} userId - ID of the comment author.
 * @param {string} body - Text of the comment.
 * @returns {Object} The newly created comment row.
 */
function insert(taskId, userId, body) {
  const result = db.prepare(
    'INSERT INTO comments (task_id, user_id, body) VALUES (?, ?, ?)'
  ).run(taskId, userId, body);
  return findById(result.lastInsertRowid);
}

module.exports = { findByTaskId, findById, insert };
