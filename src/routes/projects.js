const express = require('express');
const projectsService = require('../services/projects-service');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

router.get('/projects', (req, res) => {
  res.json(projectsService.listProjects());
});

router.post('/projects', (req, res) => {
  res.status(201).json(projectsService.createProject(req.body));
});

router.get('/projects/:id', (req, res) => {
  res.json(projectsService.getProject(parseInt(req.params.id)));
});

router.put('/projects/:id', (req, res) => {
  res.json(projectsService.updateProject(parseInt(req.params.id), req.body));
});

router.delete('/projects/:id', authenticate, (req, res) => {
  res.json(projectsService.deleteProject(parseInt(req.params.id)));
});

module.exports = router;
