import mongoose from 'mongoose';

const courseAccessSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    unique: true
  },
  studentName: {
    type: String,
    required: true
  },
  regularCourses: {
    type: Boolean,
    default: false
  },
  supplementaryCourses: {
    type: Boolean,
    default: false
  },
  certificationCourses: {
    type: Boolean,
    default: false
  },
  addedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const CourseAccess = mongoose.model('CourseAccess', courseAccessSchema);

export default CourseAccess;
