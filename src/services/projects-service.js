const projectsQueries = require('../db/queries/projects-queries');
const tasksQueries = require('../db/queries/tasks-queries');
const { isNonEmptyString } = require('../utils/validation');
const { createHttpError } = require('../utils/http-error');

/**
 * @description Returns all projects.
 * @returns {Object[]} All projects, newest first.
 */
function listProjects() {
  return projectsQueries.findAll();
}

/**
 * @description Summarises a project's tasks as counts per status.
 *
 * @param {number} projectId - ID of the project.
 * @returns {{total: number, active: number, completed: number, archived: number}} Task counts by status plus the overall total.
 */
function getProjectStats(projectId) {
  const rows = tasksQueries.countByStatusForProject(projectId);
  const stats = { total: 0, active: 0, completed: 0, archived: 0 };
  for (const row of rows) {
    stats[row.status] = row.count;
    stats.total += row.count;
  }
  return stats;
}

/**
 * @description Returns a project together with its task statistics, or throws a 404 if it does not exist.
 *
 * @param {number} id - ID of the project.
 * @returns {Object} The project row with a `stats` property.
 */
function getProject(id) {
  const project = projectsQueries.findById(id);
  if (!project) throw createHttpError(404, 'Project not found');
  return { ...project, stats: getProjectStats(id) };
}

/**
 * @description Validates and creates a new project.
 *
 * @param {Object} data - Project data from the request body.
 * @param {string} data.name - Project name (required).
 * @param {string} [data.description] - Project description.
 * @param {number} [data.owner_id] - ID of the owning user.
 * @returns {Object} The newly created project.
 */
function createProject({ name, description, owner_id }) {
  if (!name || !isNonEmptyString(name)) throw createHttpError(400, 'name is required');
  return projectsQueries.insert(name, description || null, owner_id || null);
}

/**
 * @description Applies a partial update to a project, or throws a 404 if it does not exist.
 *
 * @param {number} id - ID of the project.
 * @param {Object} data - Fields to change; omitted fields keep their current value.
 * @returns {Object} The updated project.
 */
function updateProject(id, data) {
  const existing = projectsQueries.findById(id);
  if (!existing) throw createHttpError(404, 'Project not found');
  const name = data.name !== undefined ? data.name : existing.name;
  const description = data.description !== undefined ? data.description : existing.description;
  const ownerId = data.owner_id !== undefined ? data.owner_id : existing.owner_id;
  return projectsQueries.update(id, name, description, ownerId);
}

/**
 * @description Deletes a project, or throws a 404 if it does not exist.
 *
 * @param {number} id - ID of the project.
 * @returns {{deleted: boolean}} A confirmation object with `deleted: true`.
 */
function deleteProject(id) {
  if (projectsQueries.remove(id) === 0) throw createHttpError(404, 'Project not found');
  return { deleted: true };
}

/**
 * @description Extends a project with its task count and its three most recent tasks.
 *
 * @param {Object} project - A project row.
 * @returns {Object} The project plus `taskCount` and `recentTasks`.
 */
function formatProjectSummary(project) {
  const tasks = tasksQueries.findByProjectId(project.id);
  return {
    ...project,
    taskCount: tasks.length,
    recentTasks: tasks.slice(0, 3)
  };
}

/**
 * @description Checks whether a user owns a project.
 *
 * @param {number} projectId - ID of the project.
 * @param {number} userId - ID of the user.
 * @returns {boolean|undefined} True if the user owns the project; falsy if not or if the project does not exist.
 */
function isProjectOwner(projectId, userId) {
  const project = projectsQueries.findOwnerId(projectId);
  return project && project.owner_id === userId;
}

module.exports = {
  listProjects,
  getProject,
  getProjectStats,
  createProject,
  updateProject,
  deleteProject,
  formatProjectSummary,
  isProjectOwner
};
