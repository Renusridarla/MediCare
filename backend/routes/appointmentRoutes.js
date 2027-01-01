const express = require('express');
const { body } = require('express-validator');
const {
  getDoctorAvailability,
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
} = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

// Public availability lookup so patients can check slots before or while booking
router.get('/availability', getDoctorAvailability);

router.use(authenticate);

router.get('/', getAppointments);
router.get('/:id', getAppointmentById);

router.post(
  '/',
  authorize('patient', 'admin'),
  [
    body('doctorId').notEmpty().withMessage('Doctor is required'),
    body('appointmentDate')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Appointment date must be in YYYY-MM-DD format'),
    body('appointmentTime').trim().notEmpty().withMessage('Appointment time is required'),
    body('reason').trim().notEmpty().withMessage('Reason for visit is required'),
    handleValidation,
  ],
  createAppointment
);

router.patch(
  '/:id/status',
  authorize('doctor', 'admin'),
  [
    body('status')
      .isIn(['pending', 'approved', 'rejected', 'completed', 'cancelled'])
      .withMessage('Invalid appointment status'),
    handleValidation,
  ],
  updateAppointmentStatus
);

router.patch('/:id/cancel', authorize('patient', 'admin'), cancelAppointment);

module.exports = router;
