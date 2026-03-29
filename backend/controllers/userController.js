const User = require('../models/User');
const { validationResult } = require('express-validator');

// Create User
exports.createUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, age, hobbies, bio, userId } = req.body;

    // Check if userId already exists
    const existingUser = await User.findOne({ userId });
    if (existingUser) {
      return res.status(400).json({ message: 'User ID already exists' });
    }

    const user = new User({
      name,
      email,
      age,
      hobbies,
      bio,
      userId
    });

    await user.save();
    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'Email or User ID already exists' });
    } else {
      res.status(500).json({ message: error.message });
    }
  }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update User
exports.updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    // Remove userId from updates if present (shouldn't be updated)
    delete updates.userId;

    const user = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search User by Name
exports.searchByName = async (req, res) => {
  try {
    const { name } = req.query;
    const users = await User.find({ name: new RegExp(name, 'i') });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Filter by Email and Age
exports.filterByEmailAndAge = async (req, res) => {
  try {
    const { email, minAge, maxAge } = req.query;
    const query = {};
    if (email) query.email = new RegExp(email, 'i');
    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = parseInt(minAge);
      if (maxAge) query.age.$lte = parseInt(maxAge);
    }
    const users = await User.find(query);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Find Users by Hobbies
exports.findByHobbies = async (req, res) => {
  try {
    const { hobbies } = req.query;
    const hobbyArray = hobbies.split(',').map(h => h.trim());
    const users = await User.find({ hobbies: { $in: hobbyArray } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Text Search on Bio
exports.searchBio = async (req, res) => {
  try {
    const { text } = req.query;
    const users = await User.find({ $text: { $search: text } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};