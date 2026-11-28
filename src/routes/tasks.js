const express = require('express');
const tasksService = require('../services/tasks-service');

const router = express.Router();

router.get('/tasks', (req, res) => {
  res.json(tasksService.listTasks(req.query));
});

router.post('/tasks', (req, res) => {
  res.status(201).json(tasksService.createTask(req.body));
});

router.get('/tasks/:id', (req, res) => {
  res.json(tasksService.getTaskById(parseInt(req.params.id)));
});

router.put('/tasks/:id', (req, res) => {
  res.json(tasksService.updateTask(parseInt(req.params.id), req.body));
});

router.delete('/tasks/:id', (req, res) => {
  res.json(tasksService.deleteTask(parseInt(req.params.id)));
});

module.exports = router;
