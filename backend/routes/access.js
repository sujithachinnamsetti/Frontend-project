import express from 'express';
import CourseAccess from '../models/CourseAccess.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/access
// @desc    Get all course access permissions
// @access  Private (Admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const accessList = await CourseAccess.find().sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: accessList.length,
      data: { accessList }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/access/:studentId
// @desc    Get course access for a student
// @access  Private
router.get('/:studentId', protect, async (req, res) => {
  try {
    const access = await CourseAccess.findOne({ 
      studentId: req.params.studentId 
    });

    if (!access) {
      return res.status(404).json({
        status: 'error',
        message: 'No access permissions found for this student'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { access }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/access
// @desc    Create or update course access
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { studentId, studentName, regularCourses, supplementaryCourses, certificationCourses } = req.body;

    // Check if access already exists
    let access = await CourseAccess.findOne({ studentId });

    if (access) {
      // Update existing access
      access.regularCourses = regularCourses !== undefined ? regularCourses : access.regularCourses;
      access.supplementaryCourses = supplementaryCourses !== undefined ? supplementaryCourses : access.supplementaryCourses;
      access.certificationCourses = certificationCourses !== undefined ? certificationCourses : access.certificationCourses;
      await access.save();
    } else {
      // Create new access
      access = await CourseAccess.create({
        studentId,
        studentName,
        regularCourses: regularCourses || false,
        supplementaryCourses: supplementaryCourses || false,
        certificationCourses: certificationCourses || false
      });
    }

    res.status(200).json({
      status: 'success',
      data: { access }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/access/:studentId
// @desc    Update course access permissions
// @access  Private (Admin only)
router.put('/:studentId', protect, authorize('admin'), async (req, res) => {
  try {
    const access = await CourseAccess.findOneAndUpdate(
      { studentId: req.params.studentId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!access) {
      return res.status(404).json({
        status: 'error',
        message: 'Access permissions not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { access }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/access/:studentId
// @desc    Delete course access
// @access  Private (Admin only)
router.delete('/:studentId', protect, authorize('admin'), async (req, res) => {
  try {
    const access = await CourseAccess.findOneAndDelete({ 
      studentId: req.params.studentId 
    });

    if (!access) {
      return res.status(404).json({
        status: 'error',
        message: 'Access permissions not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Access permissions deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
