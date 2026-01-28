const express = require('express');
const router = express.Router();

const { signup, login } = require('../controllers/userController');

// 🔍 ADD THIS LINE HERE (TEMPORARILY)
console.log(typeof signup, typeof login);

router.post('/signup', signup);
router.post('/login', login);

module.exports = router;
