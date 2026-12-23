const express = require('express');
const { register, login, currentUser, logout } = require('../controller/Auth.controller');
const { requireAuthentication } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuthentication, currentUser);
router.post('/logout', requireAuthentication, logout);

module.exports = router;
