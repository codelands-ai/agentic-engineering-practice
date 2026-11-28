const express = require('express');

const router = express.Router();

// Routers keep their full paths (e.g. /tasks/:id/comments spans resources),
// so they are mounted without a prefix.
router.use(require('./root'));
router.use(require('./users'));
router.use(require('./projects'));
router.use(require('./tasks'));
router.use(require('./comments'));
router.use(require('./tags'));

module.exports = router;
