const express = require('express');
const router = express.Router();
const { getAll, getById } = require('../backend/controllers');

// GET all documents from a table
router.get('/:table', getAll);

// GET a document by ID
router.get('/:table/:id', getById);

module.exports = router;
