import mongoose from 'mongoose';

const studentCourseRegistrationSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    ref: 'User'
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Course ID is required'],
    ref: 'Course'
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
  courseType: {
    type: String,
    required: [true, 'Course type is required'],
    enum: ['Regular', 'Supplementary', 'Certification', 'Summer Term']
  },
  schedule: [{
    day: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    }
  }],
  registeredDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'dropped', 'completed'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate registrations
studentCourseRegistrationSchema.index({ studentId: 1, courseId: 1, year: 1, semester: 1 }, { unique: true });

const StudentCourseRegistration = mongoose.model('StudentCourseRegistration', studentCourseRegistrationSchema);

export default StudentCourseRegistration;
