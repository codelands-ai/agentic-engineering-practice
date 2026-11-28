const express = require('express');
const commentsService = require('../services/comments-service');

const router = express.Router();

router.get('/tasks/:id/comments', (req, res) => {
  res.json(commentsService.listComments(parseInt(req.params.id)));
});

router.post('/tasks/:id/comments', (req, res) => {
  res.status(201).json(commentsService.createComment(parseInt(req.params.id), req.body));
});

module.exports = router;
