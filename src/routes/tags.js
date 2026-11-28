const express = require('express');
const tagsService = require('../services/tags-service');

const router = express.Router();

router.get('/tags', (req, res) => {
  res.json(tagsService.listTags());
});

router.post('/tags', (req, res) => {
  res.status(201).json(tagsService.createTag(req.body.name));
});

router.post('/tasks/:id/tags', (req, res) => {
  res.status(201).json(tagsService.addTagToTask(parseInt(req.params.id), req.body.tag_id));
});

router.delete('/tasks/:id/tags/:tagId', (req, res) => {
  res.json(tagsService.removeTagFromTask(parseInt(req.params.id), parseInt(req.params.tagId)));
});

module.exports = router;
