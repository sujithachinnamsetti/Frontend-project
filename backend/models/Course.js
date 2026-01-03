import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  courseName: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true
  },
  courseCode: {
    type: String,
    required: [true, 'Course code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  credits: {
    type: Number,
    required: [true, 'Credits are required'],
    min: 1,
    max: 10
  },
  instructor: {
    type: String,
    required: [true, 'Instructor is required'],
    trim: true
  },
  year: {
    type: String,
    required: [true, 'Academic year is required']
  },
  semester: {
    type: String,
    required: [true, 'Semester is required'],
    enum: ['Odd Sem', 'Even Sem', 'Summer Term']
  },
  type: {
    type: String,
    required: [true, 'Course type is required'],
    enum: ['Regular', 'Supplementary', 'Certification', 'Summer Term']
  },
  description: {
    type: String,
    trim: true
  },
  maxStudents: {
    type: Number,
    default: 50
  },
  enrolledStudents: {
    type: Number,
    default: 0
  },
  registeredDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
courseSchema.index({ type: 1, year: 1, semester: 1 });

const Course = mongoose.model('Course', courseSchema);

export default Course;
