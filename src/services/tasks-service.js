const tasksQueries = require('../db/queries/tasks-queries');
const projectsQueries = require('../db/queries/projects-queries');
const usersQueries = require('../db/queries/users-queries');
const tagsQueries = require('../db/queries/tags-queries');
const commentsQueries = require('../db/queries/comments-queries');
const { VALID_TASK_STATUSES } = require('../utils/constants');
const { isNonEmptyString } = require('../utils/validation');
const { createHttpError } = require('../utils/http-error');

/**
 * @description Throws a 400 error if a provided status is not one of the allowed task statuses.
 *
 * @param {string} [status] - Status value to check; ignored when empty.
 * @returns {void} Nothing.
 */
function assertValidStatus(status) {
  if (status && !VALID_TASK_STATUSES.includes(status)) {
    throw createHttpError(400, `status must be one of: ${VALID_TASK_STATUSES.join(', ')}`);
  }
}

/**
 * @description Returns a page of tasks, optionally filtered by status, project and assignee.
 *
 * @param {Object} query - Query-string parameters from the request.
 * @param {string} [query.status] - Only tasks with this status.
 * @param {number|string} [query.project_id] - Only tasks in this project.
 * @param {number|string} [query.assignee_id] - Only tasks assigned to this user.
 * @param {number|string} [query.page] - 1-based page number.
 * @param {number|string} [query.page_size] - Items per page (capped at 100).
 * @returns {Object[]} The matching tasks.
 */
function listTasks({ status, project_id, assignee_id, page, page_size }) {
  assertValidStatus(status);

  const limit = Math.min(100, parseInt(page_size) || 20);
  const offset = ((parseInt(page) || 1) - 1) * limit;

  return tasksQueries.findAll({
    status: status || undefined,
    projectId: project_id ? parseInt(project_id) : undefined,
    assigneeId: assignee_id ? parseInt(assignee_id) : undefined,
    limit,
    offset
  });
}

/**
 * @description Validates and creates a new task.
 *
 * @param {Object} data - Task data from the request body.
 * @param {string} data.title - Task title (required).
 * @param {string} [data.description] - Task description.
 * @param {number|string} [data.project_id] - ID of the parent project.
 * @param {number|string} [data.assignee_id] - ID of the assigned user.
 * @param {string} [data.due_date] - Due date.
 * @returns {Object} The newly created task.
 */
function createTask({ title, description, project_id, assignee_id, due_date }) {
  if (!title || !isNonEmptyString(title)) throw createHttpError(400, 'title is required');
  if (project_id && !projectsQueries.findById(parseInt(project_id))) {
    throw createHttpError(400, 'project not found');
  }
  if (assignee_id && !usersQueries.findById(parseInt(assignee_id))) {
    throw createHttpError(400, 'assignee not found');
  }
  return tasksQueries.insert({
    title,
    description: description || null,
    projectId: project_id ? parseInt(project_id) : null,
    assigneeId: assignee_id ? parseInt(assignee_id) : null,
    dueDate: due_date || null
  });
}

/**
 * @description Returns a task with its tags and comments, or throws a 404 if it does not exist.
 *
 * @param {number} id - ID of the task.
 * @returns {Object} The task with `tags` and `comments` properties.
 */
function getTaskById(id) {
  const task = tasksQueries.findById(id);
  if (!task) throw createHttpError(404, 'Task not found');
  task.tags = tagsQueries.findByTaskId(id);
  task.comments = commentsQueries.findByTaskId(id);
  return task;
}

/**
 * @description Applies a partial update to a task and maintains its completion timestamp, or throws a 404 if it does not exist.
 *
 * @param {number} id - ID of the task.
 * @param {Object} data - Fields to change; omitted fields keep their current value.
 * @param {string} [data.title] - New title.
 * @param {string} [data.description] - New description.
 * @param {string} [data.status] - New status.
 * @param {number} [data.project_id] - New project ID.
 * @param {number} [data.assignee_id] - New assignee ID.
 * @param {string} [data.due_date] - New due date.
 * @returns {Object} The updated task.
 */
function updateTask(id, { title, description, status, project_id, assignee_id, due_date }) {
  const existing = tasksQueries.findById(id);
  if (!existing) throw createHttpError(404, 'Task not found');

  assertValidStatus(status);

  const updatedStatus = status !== undefined ? status : existing.status;
  const completedAt = updatedStatus === 'completed' && existing.status !== 'completed'
    ? new Date().toISOString()
    : (updatedStatus !== 'completed' ? null : existing.completed_at);

  return tasksQueries.update(id, {
    title: title !== undefined ? title : existing.title,
    description: description !== undefined ? description : existing.description,
    status: updatedStatus,
    projectId: project_id !== undefined ? project_id : existing.project_id,
    assigneeId: assignee_id !== undefined ? assignee_id : existing.assignee_id,
    dueDate: due_date !== undefined ? due_date : existing.due_date,
    completedAt
  });
}

/**
 * @description Deletes a task, or throws a 404 if it does not exist.
 *
 * @param {number} id - ID of the task.
 * @returns {{deleted: boolean}} A confirmation object with `deleted: true`.
 */
function deleteTask(id) {
  if (tasksQueries.remove(id) === 0) throw createHttpError(404, 'Task not found');
  return { deleted: true };
}

module.exports = { listTasks, createTask, getTaskById, updateTask, deleteTask };
