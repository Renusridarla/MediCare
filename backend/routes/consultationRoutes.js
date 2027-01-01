const express = require('express');
const { body } = require('express-validator');
const {
  upsertConsultation,
  getConsultations,
  getByAppointment,
} = require('../controllers/consultationController');
const { authenticate, authorize } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.get('/', getConsultations);
router.get('/appointment/:appointmentId', getByAppointment);

router.post(
  '/',
  authorize('doctor', 'admin'),
  [
    body('appointmentId').notEmpty().withMessage('Appointment ID is required'),
    body('notes').trim().notEmpty().withMessage('Consultation notes are required'),
    body('diagnosis').trim().notEmpty().withMessage('Diagnosis is required'),
    handleValidation,
  ],
  upsertConsultation
);

module.exports = router;
