const { db } = require('../connection');

/**
 * @description Fetches all tags ordered alphabetically by name.
 * @returns {Object[]} All tag rows.
 */
function findAll() {
  return db.prepare('SELECT * FROM tags ORDER BY name ASC').all();
}

/**
 * @description Fetches a single tag by ID.
 *
 * @param {number} id - ID of the tag.
 * @returns {Object|undefined} The tag row, or undefined if none exists.
 */
function findById(id) {
  return db.prepare('SELECT * FROM tags WHERE id = ?').get(id);
}

/**
 * @description Fetches all tags attached to a task.
 *
 * @param {number} taskId - ID of the task.
 * @returns {Object[]} The tag rows applied to the task.
 */
function findByTaskId(taskId) {
  return db.prepare(
    'SELECT t.* FROM tags t JOIN task_tags tt ON tt.tag_id = t.id WHERE tt.task_id = ?'
  ).all(taskId);
}

/**
 * @description Inserts a new tag and returns the stored row.
 *
 * @param {string} name - Unique tag name.
 * @returns {Object} The newly created tag row.
 */
function insert(name) {
  const result = db.prepare('INSERT INTO tags (name) VALUES (?)').run(name);
  return findById(result.lastInsertRowid);
}

/**
 * @description Links an existing tag to a task.
 *
 * @param {number} taskId - ID of the task.
 * @param {number} tagId - ID of the tag.
 * @returns {void} Nothing.
 */
function attachToTask(taskId, tagId) {
  db.prepare('INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?)').run(taskId, tagId);
}

/**
 * @description Removes the link between a tag and a task.
 *
 * @param {number} taskId - ID of the task.
 * @param {number} tagId - ID of the tag.
 * @returns {number} The number of links removed (0 if none matched).
 */
function detachFromTask(taskId, tagId) {
  return db.prepare(
    'DELETE FROM task_tags WHERE task_id = ? AND tag_id = ?'
  ).run(taskId, tagId).changes;
}

module.exports = { findAll, findById, findByTaskId, insert, attachToTask, detachFromTask };
