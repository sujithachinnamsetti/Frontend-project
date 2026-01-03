import express from 'express';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/teachers
// @desc    Get all teachers
// @access  Private (Admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');

    res.status(200).json({
      status: 'success',
      results: teachers.length,
      data: { teachers }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/teachers/:id
// @desc    Get single teacher
// @access  Private (Teacher can view own, Admin can view all)
router.get('/:id', protect, async (req, res) => {
  try {
    const teacher = await User.findOne({ 
      id: req.params.id,
      role: 'teacher'
    }).select('-password');

    if (!teacher) {
      return res.status(404).json({
        status: 'error',
        message: 'Teacher not found'
      });
    }

    // Check if user is trying to access their own profile or is admin
    const isOwnProfile = req.user._id.toString() === teacher._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwnProfile && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this profile'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { teacher }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/teachers/:id
// @desc    Update teacher
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const teacher = await User.findOneAndUpdate(
      { id: req.params.id, role: 'teacher' },
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    if (!teacher) {
      return res.status(404).json({
        status: 'error',
        message: 'Teacher not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { teacher }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/teachers/:id
// @desc    Delete teacher
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const teacher = await User.findOneAndDelete({ 
      id: req.params.id,
      role: 'teacher'
    });

    if (!teacher) {
      return res.status(404).json({
        status: 'error',
        message: 'Teacher not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Teacher deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
