const express = require('express');
const {
  getPatients,
  getMyProfile,
  updateMyProfile,
  getPatientById,
  updatePatient,
} = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

// Patient self profile routes (must come before /:id)
router.get('/me', authorize('patient'), getMyProfile);
router.put('/me', authorize('patient'), updateMyProfile);

// Authorized patient directory & records
router.get('/', authorize('admin', 'doctor'), getPatients);
router.get('/:id', authorize('admin', 'doctor', 'patient'), getPatientById);
router.put('/:id', authorize('admin', 'patient'), updatePatient);

module.exports = router;
