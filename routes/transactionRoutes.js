const express = require('express');
const router = express.Router();

// ✅ Import controllers
const {
  transferMoney,
  getTransactionHistory,
  requestMoney,
  acceptRequest,
  rejectRequest
} = require('../controllers/transactionController');

// ✅ Import auth middleware
const authMiddleware = require('../middleware/auth');

// 🔍 TEMP DEBUG (VERY IMPORTANT – keep for now)
console.log({
  transferMoney: typeof transferMoney,
  getTransactionHistory: typeof getTransactionHistory,
  requestMoney: typeof requestMoney,
  acceptRequest: typeof acceptRequest,
  rejectRequest: typeof rejectRequest,
  authMiddleware: typeof authMiddleware
});

// ❌ SAFETY CHECK (prevents Express crash)
if (
  typeof transferMoney !== 'function' ||
  typeof getTransactionHistory !== 'function' ||
  typeof requestMoney !== 'function' ||
  typeof acceptRequest !== 'function' ||
  typeof rejectRequest !== 'function' ||
  typeof authMiddleware !== 'function'
) {
  throw new Error('❌ One or more transaction handlers are NOT functions');
}

// 🔐 Apply auth middleware to ALL transaction routes
router.use(authMiddleware);

// 📜 Get Transaction History
router.get('/', getTransactionHistory);

// 💸 Transfer Money
router.post('/transfer', transferMoney);

// 📩 Request Money
router.post('/request', requestMoney);

// ✅ Accept Request
router.post('/accept/:transactionId', acceptRequest);

// ❌ Reject Request
router.post('/reject/:transactionId', rejectRequest);

module.exports = router;
