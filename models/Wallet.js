const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  // We link this wallet to a specific User
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // This tells Mongoose this ID belongs to the User model
    required: true,
    unique: true // One user can only have one wallet
  },
  balance: {
    type: Number,
    default: 0, // Start with 0 rupees
    min: 0 // Balance can never be negative
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Wallet', walletSchema);