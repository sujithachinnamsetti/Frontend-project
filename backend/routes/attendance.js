import express from 'express';
import Attendance from '../models/Attendance.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/attendance
// @desc    Get attendance records
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { courseId, studentId, startDate, endDate } = req.query;
    let query = {};

    if (courseId) query.courseId = courseId;
    if (studentId) query.studentId = studentId;
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(query)
      .populate('courseId')
      .sort({ date: -1 });

    res.status(200).json({
      status: 'success',
      results: attendance.length,
      data: { attendance }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/attendance
// @desc    Mark attendance
// @access  Private (Teacher/Admin)
router.post('/', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { courseId, studentId, date, status } = req.body;

    // Check if attendance already exists for this date
    const existingAttendance = await Attendance.findOne({
      courseId,
      studentId,
      date: new Date(date)
    });

    if (existingAttendance) {
      // Update existing attendance
      existingAttendance.status = status;
      existingAttendance.markedBy = req.user.id || req.user.email;
      await existingAttendance.save();

      return res.status(200).json({
        status: 'success',
        data: { attendance: existingAttendance }
      });
    }

    // Create new attendance record
    const attendance = await Attendance.create({
      courseId,
      studentId,
      date: new Date(date),
      status,
      markedBy: req.user.id || req.user.email
    });

    res.status(201).json({
      status: 'success',
      data: { attendance }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/attendance/student/:studentId
// @desc    Get attendance for a specific student
// @access  Private
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const attendance = await Attendance.find({ 
      studentId: req.params.studentId 
    }).populate('courseId').sort({ date: -1 });

    res.status(200).json({
      status: 'success',
      results: attendance.length,
      data: { attendance }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/attendance/course/:courseId
// @desc    Get attendance for a specific course
// @access  Private
router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const attendance = await Attendance.find({ 
      courseId: req.params.courseId 
    }).sort({ date: -1 });

    res.status(200).json({
      status: 'success',
      results: attendance.length,
      data: { attendance }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/attendance/statistics/:studentId/:courseId
// @desc    Get attendance statistics
// @access  Private
router.get('/statistics/:studentId/:courseId', protect, async (req, res) => {
  try {
    const { studentId, courseId } = req.params;

    const attendance = await Attendance.find({ studentId, courseId });

    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'Present').length;
    const absent = attendance.filter(a => a.status === 'Absent').length;
    const late = attendance.filter(a => a.status === 'Late').length;
    const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

    res.status(200).json({
      status: 'success',
      data: {
        total,
        present,
        absent,
        late,
        percentage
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
