import express from 'express';
import { body } from 'express-validator';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Generate unique ID
const generateUniqueId = async (role) => {
  let newId;
  let isUnique = false;

  while (!isUnique) {
    if (role === 'student') {
      newId = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    } else if (role === 'teacher') {
      newId = Math.floor(10000 + Math.random() * 90000).toString();
    }

    const existingUser = await User.findOne({ id: newId });
    if (!existingUser) {
      isUnique = true;
    }
  }

  return newId;
};

// @route   POST /api/auth/generate-id
// @desc    Generate a unique ID for registration
// @access  Public
router.post('/generate-id', async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !['student', 'teacher'].includes(role)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid role (student or teacher) is required'
      });
    }

    const newId = await generateUniqueId(role);

    res.status(200).json({
      status: 'success',
      id: newId,
      type: role === 'student' ? '10-digit' : '5-digit'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['student', 'teacher']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const { name, email, password, role, username } = req.body;
    
    console.log('📝 Registration Request:', { name, email, role, username: username || 'NOT PROVIDED' });

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Email already registered'
      });
    }

    // Use provided username as ID, or generate one if not provided
    let userId = username;
    if (!userId) {
      userId = await generateUniqueId(role);
    }

    // Check if ID already exists
    const existingId = await User.findOne({ id: userId });
    if (existingId) {
      return res.status(400).json({
        status: 'error',
        message: 'ID already in use. Please generate a new one.'
      });
    }

    // Create user
    const user = await User.create({
      id: userId,
      name,
      email,
      password,
      role
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      status: 'success',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  body('role').isIn(['student', 'teacher', 'admin']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // Default admin credentials
    if (role === 'admin' && username === 'admin123' && password === 'admin123') {
      const token = generateToken('admin');
      return res.status(200).json({
        status: 'success',
        data: {
          token,
          user: {
            id: 'admin123',
            name: 'Administrator',
            email: 'admin@system.com',
            role: 'admin'
          }
        }
      });
    }

    // Default credentials check
    const defaultCreds = {
      student: { username: 'student123', password: 'pass123' },
      teacher: { username: 'teacher123', password: 'teach123' }
    };

    if (defaultCreds[role] && username === defaultCreds[role].username && password === defaultCreds[role].password) {
      const token = generateToken(username);
      return res.status(200).json({
        status: 'success',
        data: {
          token,
          user: {
            id: username,
            name: role.charAt(0).toUpperCase() + role.slice(1),
            email: `${username}@system.com`,
            role: role
          }
        }
      });
    }

    // Find user by ID or username
    const user = await User.findOne({ 
      $or: [{ id: username }, { email: username }],
      role: role
    }).select('+password');

    console.log('🔍 Login attempt:', { username, role, userFound: !!user });

    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials - User not found'
      });
    }

    console.log('✅ User found:', { id: user.id, name: user.name, email: user.email });

    // Check password
    const isPasswordCorrect = await user.comparePassword(password);
    console.log('🔑 Password check:', { isPasswordCorrect });
    
    if (!isPasswordCorrect) {
      console.log('❌ Password incorrect');
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials - Password incorrect'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      status: 'success',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    res.status(200).json({
      status: 'success',
      data: {
        user: req.user
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
