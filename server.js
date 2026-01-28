require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

// Routes
const userRoutes = require('./routes/userRoutes');
const walletRoutes = require('./routes/walletRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

const app = express();

/**
 * ===============================
 * 🌐 GLOBAL MIDDLEWARE
 * ===============================
 */

// Parse JSON bodies
app.use(express.json());

// Serve static files (HTML, CSS, JS) from "public" folder
app.use(express.static('public'));

/**
 * ===============================
 * 🗄️ DATABASE CONNECTION
 * ===============================
 */

mongoose.connect(
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/phonepe-clone'
)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
  });

/**
 * ===============================
 * 🛣️ ROUTES
 * ===============================
 */

app.use('/api/user', userRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/transactions', transactionRoutes);

/**
 * ===============================
 * 🚀 START SERVER
 * ===============================
 */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
