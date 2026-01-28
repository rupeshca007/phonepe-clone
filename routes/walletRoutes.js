const express = require('express');
const router = express.Router();
const { getWallet, addMoney } = require('../controllers/walletController');
const authMiddleware = require('../middleware/auth');

// Apply authMiddleware to ALL routes below this line
router.use(authMiddleware);

router.get('/', getWallet);
router.post('/add', addMoney);

module.exports = router;