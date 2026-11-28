const tagsQueries = require('../db/queries/tags-queries');
const tasksQueries = require('../db/queries/tasks-queries');
const { isNonEmptyString } = require('../utils/validation');
const { createHttpError } = require('../utils/http-error');

function isUniqueViolation(err) {
  return err.message && err.message.includes('UNIQUE');
}

function listTags() {
  return tagsQueries.findAll();
}

function createTag(name) {
  if (!name || !isNonEmptyString(name)) throw createHttpError(400, 'name is required');
  try {
    return tagsQueries.insert(name.toLowerCase().trim());
  } catch (err) {
    if (isUniqueViolation(err)) throw createHttpError(409, 'tag already exists');
    throw err;
  }
}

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

function removeTagFromTask(taskId, tagId) {
  if (tagsQueries.detachFromTask(taskId, tagId) === 0) {
    throw createHttpError(404, 'Tag not applied to this task');
  }
  return { deleted: true };
}

module.exports = { listTags, createTag, addTagToTask, removeTagFromTask };
