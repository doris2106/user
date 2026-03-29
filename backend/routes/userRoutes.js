const express = require('express');
const { body, param } = require('express-validator');
const userController = require('../controllers/userController');

const router = express.Router();

// Validation rules
const userValidation = [
  body('name').isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('age').optional().isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120'),
  body('userId').notEmpty().withMessage('User ID is required')
];

const updateValidation = [
  body('name').optional().isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('age').optional().isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120')
];

// Routes
router.post('/addUser', userValidation, userController.createUser);
router.get('/users', userController.getAllUsers);
router.put('/updateUser/:id', [param('id').isMongoId().withMessage('Invalid user ID'), ...updateValidation], userController.updateUser);
router.delete('/deleteUser/:id', param('id').isMongoId().withMessage('Invalid user ID'), userController.deleteUser);

// Advanced features
router.get('/search/name', userController.searchByName);
router.get('/filter/email-age', userController.filterByEmailAndAge);
router.get('/search/hobbies', userController.findByHobbies);
router.get('/search/bio', userController.searchBio);

module.exports = router;