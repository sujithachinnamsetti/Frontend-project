import express from 'express';
import FeePayment from '../models/FeePayment.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/fees
// @desc    Get all fee payments
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { studentId, academicYear, semester, feeType } = req.query;
    let query = {};

    if (studentId) query.studentId = studentId;
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = semester;
    if (feeType) query.feeType = feeType;

    const payments = await FeePayment.find(query).sort({ paymentDate: -1 });

    res.status(200).json({
      status: 'success',
      results: payments.length,
      data: { payments }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/fees/student/:studentId
// @desc    Get fee payments for a student
// @access  Private
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const payments = await FeePayment.find({ 
      studentId: req.params.studentId 
    }).sort({ paymentDate: -1 });

    const total = payments.reduce((sum, payment) => sum + payment.amount, 0);

    res.status(200).json({
      status: 'success',
      results: payments.length,
      data: { 
        payments,
        totalPaid: total
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   POST /api/fees
// @desc    Create fee payment
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { studentId, studentName, feeType, amount, academicYear, semester } = req.body;

    const payment = await FeePayment.create({
      studentId,
      studentName,
      feeType,
      amount,
      academicYear,
      semester
    });

    res.status(201).json({
      status: 'success',
      data: { payment }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/fees/:id
// @desc    Get single fee payment
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const payment = await FeePayment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: 'Payment not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { payment }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/fees/:id
// @desc    Delete fee payment
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const payment = await FeePayment.findByIdAndDelete(req.params.id);

    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: 'Payment not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Payment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
