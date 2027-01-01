const express = require('express');
const { body } = require('express-validator');
const {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  toggleDoctorStatus,
  deleteDoctor,
} = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

// Public doctor listing & profile
router.get('/', getDoctors);
router.get('/:id', getDoctorById);

// Admin-managed doctor CRUD
router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Doctor name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('department').trim().notEmpty().withMessage('Department is required'),
    body('specialization').trim().notEmpty().withMessage('Specialization is required'),
    body('consultationFee').isFloat({ min: 0 }).withMessage('Consultation fee must be a positive number'),
    handleValidation,
  ],
  createDoctor
);

router.put('/:id', authenticate, authorize('admin', 'doctor'), updateDoctor);
router.patch('/:id/status', authenticate, authorize('admin'), toggleDoctorStatus);
router.delete('/:id', authenticate, authorize('admin'), deleteDoctor);

module.exports = router;
