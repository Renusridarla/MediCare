const express = require('express');
const {
  getAdminDashboard,
  getDoctorDashboard,
  getPatientDashboard,
} = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/admin', authorize('admin'), getAdminDashboard);
router.get('/doctor', authorize('doctor'), getDoctorDashboard);
router.get('/patient', authorize('patient'), getPatientDashboard);

module.exports = router;
