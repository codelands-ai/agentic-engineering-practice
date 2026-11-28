const express = require('express');
const usersService = require('../services/users-service');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

router.get('/users', (req, res) => {
  res.json(usersService.listUsers());
});

router.post('/users', async (req, res) => {
  const { name, email } = req.body;
  const user = await usersService.createUser(name, email);
  res.status(201).json(user);
});

router.get('/users/:id', (req, res) => {
  res.json(usersService.getUserById(parseInt(req.params.id)));
});

router.put('/users/:id', (req, res) => {
  res.json(usersService.updateUser(parseInt(req.params.id), req.body));
});

router.delete('/users/:id', authenticate, (req, res) => {
  res.json(usersService.deleteUser(parseInt(req.params.id)));
});

module.exports = router;
