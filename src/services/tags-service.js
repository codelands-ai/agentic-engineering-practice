const tagsQueries = require('../db/queries/tags-queries');
const tasksQueries = require('../db/queries/tasks-queries');
const { isNonEmptyString } = require('../utils/validation');
const { createHttpError } = require('../utils/http-error');

/**
 * @description Detects whether a database error was caused by a UNIQUE constraint violation.
 *
 * @param {Error} err - The error thrown by the database.
 * @returns {boolean} True if the error message mentions a UNIQUE constraint.
 */
function isUniqueViolation(err) {
  return err.message && err.message.includes('UNIQUE');
}

/**
 * @description Returns all tags.
 * @returns {Object[]} All tags, ordered by name.
 */
function listTags() {
  return tagsQueries.findAll();
}

/**
 * @description Validates and creates a tag with a lowercased, trimmed name, or throws a 409 if it already exists.
 *
 * @param {string} name - Tag name (required).
 * @returns {Object} The newly created tag.
 */
function createTag(name) {
  if (!name || !isNonEmptyString(name)) throw createHttpError(400, 'name is required');
  try {
    return tagsQueries.insert(name.toLowerCase().trim());
  } catch (err) {
    if (isUniqueViolation(err)) throw createHttpError(409, 'tag already exists');
    throw err;
  }
}

/**
 * @description Attaches an existing tag to an existing task, throwing 404 or 409 on missing records or duplicates.
 *
 * @param {number} taskId - ID of the task.
 * @param {number|string} tagId - ID of the tag.
 * @returns {{task_id: number, tag_id: number}} The task and tag IDs that were linked.
 */
function addTagToTask(taskId, tagId) {
  if (!tasksQueries.findById(taskId)) throw createHttpError(404, 'Task not found');
  if (!tagId) throw createHttpError(400, 'tag_id is required');
  if (!tagsQueries.findById(parseInt(tagId))) throw createHttpError(404, 'Tag not found');

  try {
    tagsQueries.attachToTask(taskId, parseInt(tagId));
  } catch (err) {
    if (isUniqueViolation(err)) throw createHttpError(409, 'tag already applied to this task');
    throw err;
  }
  return { task_id: taskId, tag_id: parseInt(tagId) };
}

/**
 * @description Detaches a tag from a task, or throws a 404 if it was not applied.
 *
 * @param {number} taskId - ID of the task.
 * @param {number} tagId - ID of the tag.
 * @returns {{deleted: boolean}} A confirmation object with `deleted: true`.
 */
function removeTagFromTask(taskId, tagId) {
  if (tagsQueries.detachFromTask(taskId, tagId) === 0) {
    throw createHttpError(404, 'Tag not applied to this task');
  }
  return { deleted: true };
}

module.exports = { listTags, createTag, addTagToTask, removeTagFromTask };
