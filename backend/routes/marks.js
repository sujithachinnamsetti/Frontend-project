import express from 'express';
import Mark from '../models/Mark.js';
import Course from '../models/Course.js';
import StudentCourseRegistration from '../models/StudentCourseRegistration.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/marks
// @desc    Add or update marks for a student
// @access  Private (Teacher and Admin only)
router.post('/', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { studentId, courseId, internalMarks, externalMarks, year, semester } = req.body;

    if (!studentId || !courseId || internalMarks === undefined || externalMarks === undefined || !year || !semester) {
      return res.status(400).json({
        status: 'error',
        message: 'All fields are required'
      });
    }

    // Validate marks range
    if (internalMarks < 0 || internalMarks > 50 || externalMarks < 0 || externalMarks > 50) {
      return res.status(400).json({
        status: 'error',
        message: 'Internal marks must be 0-50 and external marks must be 0-50'
      });
    }

    let mark = await Mark.findOne({
      studentId,
      courseId,
      year,
      semester
    });

    if (mark) {
      mark.internalMarks = internalMarks;
      mark.externalMarks = externalMarks;
      mark.marksPostedBy = req.user.id;
      mark.isMarksPosted = true;
      await mark.save();
    } else {
      mark = await Mark.create({
        studentId,
        courseId,
        internalMarks,
        externalMarks,
        year,
        semester,
        marksPostedBy: req.user.id,
        isMarksPosted: true
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Marks saved successfully',
      data: { mark }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/marks/student/:studentId
// @desc    Get all marks for a student
// @access  Private (Student, Teacher, Admin)
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const { year, semester } = req.query;
    
    // Check authorization
    const isOwnProfile = req.user.id === req.params.studentId;
    const isTeacherOrAdmin = ['teacher', 'admin'].includes(req.user.role);
    
    if (!isOwnProfile && !isTeacherOrAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to view these marks'
      });
    }

    let query = { studentId: req.params.studentId };
    if (year) query.year = year;
    if (semester) query.semester = semester;

    const marks = await Mark.find(query).populate('courseId');

    // Calculate CGPA
    let totalGradePoints = 0;
    let totalCourses = marks.length;

    marks.forEach(mark => {
      totalGradePoints += mark.gradePoints;
    });

    const cgpa = totalCourses > 0 ? (totalGradePoints / totalCourses).toFixed(2) : 0;

    res.status(200).json({
      status: 'success',
      data: {
        marks,
        cgpa,
        totalCourses
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/marks/course/:courseId
// @desc    Get all students' marks for a course
// @access  Private (Teacher and Admin only)
router.get('/course/:courseId', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { year, semester } = req.query;
    let query = { courseId: req.params.courseId };
    
    if (year) query.year = year;
    if (semester) query.semester = semester;

    const marks = await Mark.find(query).populate('courseId');

    res.status(200).json({
      status: 'success',
      results: marks.length,
      data: { marks }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/marks/:id
// @desc    Update marks
// @access  Private (Teacher and Admin only)
router.put('/:id', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { internalMarks, externalMarks } = req.body;

    if (internalMarks === undefined || externalMarks === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'Internal and external marks are required'
      });
    }

    const mark = await Mark.findByIdAndUpdate(
      req.params.id,
      {
        internalMarks,
        externalMarks,
        marksPostedBy: req.user.id,
        isMarksPosted: true
      },
      { new: true, runValidators: true }
    ).populate('courseId');

    if (!mark) {
      return res.status(404).json({
        status: 'error',
        message: 'Mark record not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Marks updated successfully',
      data: { mark }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/marks/:id
// @desc    Delete marks
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const mark = await Mark.findByIdAndDelete(req.params.id);

    if (!mark) {
      return res.status(404).json({
        status: 'error',
        message: 'Mark record not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Marks deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
