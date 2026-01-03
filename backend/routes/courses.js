import express from 'express';
import Course from '../models/Course.js';
import StudentCourseRegistration from '../models/StudentCourseRegistration.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/courses
// @desc    Get all courses
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { year, semester, type } = req.query;
    let query = { isActive: true };

    if (year) query.year = year;
    if (semester) query.semester = semester;
    if (type) query.type = type;

    const courses = await Course.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: courses.length,
      data: { courses }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/courses/my-registrations
// @desc    Get student's registered courses
// @access  Private (Student)
router.get('/my-registrations', protect, async (req, res) => {
  try {
    const { year, semester, type, studentId } = req.query;
    // Use studentId from query param if provided, otherwise use authenticated user's id
    const targetStudentId = studentId || req.user.id;

    let query = { studentId: targetStudentId, status: 'active' };
    
    if (year) query.year = year;
    if (semester) query.semester = semester;
    if (type) query.courseType = type;

    const registrations = await StudentCourseRegistration.find(query)
      .populate('courseId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: registrations.length,
      data: { registrations }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/courses/:id
// @desc    Get single course
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Generate random timetable slots (3-4 classes per week, 2 hours each)
const generateWeeklySchedule = () => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const availableTimeSlots = [
    { start: '09:20', end: '11:20' },
    { start: '11:30', end: '13:30' },
    { start: '14:00', end: '16:00' },
    { start: '16:10', end: '18:10' }
  ];
  
  // Generate 3 or 4 random classes
  const numClasses = Math.random() < 0.5 ? 3 : 4;
  const schedule = [];
  const usedDays = new Set();
  
  while (schedule.length < numClasses && usedDays.size < days.length) {
    const randomDay = days[Math.floor(Math.random() * days.length)];
    
    // Avoid duplicate days
    if (!usedDays.has(randomDay)) {
      usedDays.add(randomDay);
      const timeSlot = availableTimeSlots[Math.floor(Math.random() * availableTimeSlots.length)];
      
      schedule.push({
        day: randomDay,
        startTime: timeSlot.start,
        endTime: timeSlot.end
      });
    }
  }
  
  return schedule.sort((a, b) => {
    return days.indexOf(a.day) - days.indexOf(b.day);
  });
};

// @route   POST /api/courses
// @desc    Create a new course
// @access  Private (Admin and Teacher)
router.post('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { courseName, courseCode, credits, instructor, year, semester, type, description, maxStudents } = req.body;

    // Check if course code already exists
    const existingCourse = await Course.findOne({ courseCode });
    if (existingCourse) {
      return res.status(400).json({
        status: 'error',
        message: 'Course code already exists'
      });
    }

    const course = await Course.create({
      courseName,
      courseCode,
      credits,
      instructor,
      year,
      semester,
      type,
      description: description || '',
      maxStudents: maxStudents || 50,
      enrolledStudents: 0
    });

    res.status(201).json({
      status: 'success',
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/courses/:id
// @desc    Update a course
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/courses/:id
// @desc    Delete a course
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Course deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/courses/:id/register
// @desc    Register a student for a course
// @access  Private (Student)
router.post('/:id/register', protect, async (req, res) => {
  try {
    const courseId = req.params.id;
    const studentId = req.user.id;

    // Find the course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    // Check if student already registered
    const existingRegistration = await StudentCourseRegistration.findOne({
      studentId,
      courseId,
      year: course.year,
      semester: course.semester
    });

    if (existingRegistration) {
      return res.status(400).json({
        status: 'error',
        message: 'You are already registered for this course'
      });
    }

    // Check if course is full
    if (course.enrolledStudents >= course.maxStudents) {
      return res.status(400).json({
        status: 'error',
        message: 'Course is full'
      });
    }

    // Generate weekly schedule for the student
    const schedule = generateWeeklySchedule();

    // Create registration
    const registration = await StudentCourseRegistration.create({
      studentId,
      courseId,
      year: course.year,
      semester: course.semester,
      courseType: course.type,
      schedule
    });

    // Update enrolled students count
    course.enrolledStudents += 1;
    await course.save();

    // Populate course details
    await registration.populate('courseId');

    res.status(201).json({
      status: 'success',
      message: 'Successfully registered for the course',
      data: { registration }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/courses/:id/unregister
// @desc    Unregister from a course
// @access  Private (Student)
router.delete('/:id/unregister', protect, async (req, res) => {
  try {
    const courseId = req.params.id;
    const studentId = req.user.id;

    const registration = await StudentCourseRegistration.findOneAndUpdate(
      { studentId, courseId, status: 'active' },
      { status: 'dropped' },
      { new: true }
    );

    if (!registration) {
      return res.status(404).json({
        status: 'error',
        message: 'Registration not found'
      });
    }

    // Update enrolled students count
    const course = await Course.findById(courseId);
    if (course && course.enrolledStudents > 0) {
      course.enrolledStudents -= 1;
      await course.save();
    }

    res.status(200).json({
      status: 'success',
      message: 'Successfully unregistered from the course'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
