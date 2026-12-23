const express = require('express');
const { getSummary } = require('../controller/Dashboard.controller');
const { requireAuthentication } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/summary', requireAuthentication, getSummary);

module.exports = router;
