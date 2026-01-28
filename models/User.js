const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true, // Ensures no two users have the same email
    lowercase: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true, // Crucial for wallet apps
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

module.exports = mongoose.model('User', userSchema);