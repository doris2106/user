const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    minlength: [3, 'Name must be at least 3 characters long']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  age: {
    type: Number,
    min: [0, 'Age cannot be negative'],
    max: [120, 'Age cannot exceed 120']
  },
  hobbies: [String],
  bio: String,
  userId: {
    type: String,
    unique: true,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 365 * 24 * 60 * 60 // TTL index: expires after 1 year
  }
});

// Indexes
userSchema.index({ name: 1 }); // Single index on name
userSchema.index({ email: 1, age: 1 }); // Compound index on email and age
userSchema.index({ hobbies: 1 }); // Multikey index on hobbies
userSchema.index({ bio: 'text' }); // Text index on bio
userSchema.index({ userId: 'hashed' }); // Hashed index on userId

module.exports = mongoose.model('User', userSchema);