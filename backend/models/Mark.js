import mongoose from 'mongoose';

const markSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    index: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  internalMarks: {
    type: Number,
    min: 0,
    max: 50,
    default: 0
  },
  externalMarks: {
    type: Number,
    min: 0,
    max: 50,
    default: 0
  },
  totalMarks: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F', '-'],
    default: '-'
  },
  gradePoints: {
    type: Number,
    min: 0,
    max: 4,
    default: 0
  },
  year: {
    type: String,
    required: true
  },
  semester: {
    type: String,
    required: true
  },
  marksPostedBy: {
    type: String,
    default: null
  },
  isMarksPosted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate total marks and grade when saving
markSchema.pre('save', function(next) {
  this.totalMarks = this.internalMarks + this.externalMarks;
  
  // Calculate grade based on total marks
  if (this.totalMarks >= 90) {
    this.grade = 'A+';
    this.gradePoints = 4.0;
  } else if (this.totalMarks >= 80) {
    this.grade = 'A';
    this.gradePoints = 3.7;
  } else if (this.totalMarks >= 70) {
    this.grade = 'B+';
    this.gradePoints = 3.3;
  } else if (this.totalMarks >= 60) {
    this.grade = 'B';
    this.gradePoints = 3.0;
  } else if (this.totalMarks >= 50) {
    this.grade = 'C+';
    this.gradePoints = 2.3;
  } else if (this.totalMarks >= 40) {
    this.grade = 'C';
    this.gradePoints = 2.0;
  } else if (this.totalMarks >= 30) {
    this.grade = 'D';
    this.gradePoints = 1.0;
  } else {
    this.grade = 'F';
    this.gradePoints = 0;
  }
  
  this.updatedAt = Date.now();
  next();
});

// Compound index to ensure one mark record per student-course combination
markSchema.index({ studentId: 1, courseId: 1, year: 1, semester: 1 }, { unique: true });

export default mongoose.model('Mark', markSchema);
