import mongoose from 'mongoose';

const feePaymentSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  feeType: {
    type: String,
    required: true,
    enum: ['Tuition Fee', 'Exam Fee', 'Transport Fee', 'Detain Fee', 'Fine Fee']
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  academicYear: {
    type: String,
    required: true
  },
  semester: {
    type: String,
    required: true
  },
  paymentDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed'],
    default: 'Paid'
  },
  transactionId: {
    type: String,
    unique: true
  }
}, {
  timestamps: true
});

// Generate transaction ID before saving
feePaymentSchema.pre('save', function(next) {
  if (!this.transactionId) {
    this.transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
  next();
});

const FeePayment = mongoose.model('FeePayment', feePaymentSchema);

export default FeePayment;
