const Patient = require('../models/Patient');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Consultation = require('../models/Consultation');

// GET /api/patients — Admin sees all; Doctor sees patients who have appointments with them
const getPatients = async (req, res, next) => {
  try {
    const { search } = req.query;
    let filter = {};

    if (req.user.role === 'doctor') {
      if (!req.doctor) {
        return res.status(404).json({ message: 'Doctor profile not found.' });
      }
      const patientIds = await Appointment.distinct('patientId', { doctorId: req.doctor._id });
      filter._id = { $in: patientIds };
    }

    if (search && search.trim()) {
      const rx = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const patients = await Patient.find(filter).sort({ createdAt: -1 });
    res.json({ count: patients.length, patients });
  } catch (err) {
    next(err);
  }
};

// GET /api/patients/me — Logged-in patient's own profile + summary
const getMyProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found.' });
    }
    res.json({ patient });
  } catch (err) {
    next(err);
  }
};

// PUT /api/patients/me — Logged-in patient updates own profile
const updateMyProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found.' });
    }

    const fields = ['name', 'phone', 'dateOfBirth', 'gender', 'bloodGroup', 'address', 'emergencyContact', 'medicalHistory'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        patient[field] = req.body[field];
      }
    });

    await patient.save();

    if (req.body.name !== undefined) {
      await User.findByIdAndUpdate(req.user._id, { name: patient.name });
    }

    res.json({ message: 'Profile updated successfully.', patient });
  } catch (err) {
    next(err);
  }
};

// GET /api/patients/:id — Authorized users only (Admin, owning Patient, or Doctor assigned to patient)
const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    if (req.user.role === 'patient' && String(patient.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to view this patient record.' });
    }

    if (req.user.role === 'doctor') {
      const hasAppointment = await Appointment.exists({
        doctorId: req.doctor?._id,
        patientId: patient._id,
      });
      if (!hasAppointment) {
        return res.status(403).json({ message: 'You can only view records of your assigned patients.' });
      }
    }

    const [appointments, consultations] = await Promise.all([
      Appointment.find({ patientId: patient._id })
        .populate('doctorId', 'name department specialization consultationFee')
        .sort({ appointmentDate: -1, createdAt: -1 }),
      Consultation.find({ patientId: patient._id })
        .populate('doctorId', 'name department specialization')
        .populate('appointmentId', 'appointmentDate appointmentTime reason status')
        .sort({ createdAt: -1 }),
    ]);

    res.json({ patient, appointments, consultations });
  } catch (err) {
    next(err);
  }
};

// PUT /api/patients/:id — Admin or owning Patient
const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isSelf = req.user.role === 'patient' && String(patient.userId) === String(req.user._id);

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ message: 'You are not authorized to update this patient record.' });
    }

    const fields = ['name', 'phone', 'dateOfBirth', 'gender', 'bloodGroup', 'address', 'emergencyContact', 'medicalHistory'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        patient[field] = req.body[field];
      }
    });

    await patient.save();
    if (req.body.name !== undefined) {
      await User.findByIdAndUpdate(patient.userId, { name: patient.name });
    }

    res.json({ message: 'Patient updated successfully.', patient });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPatients,
  getMyProfile,
  updateMyProfile,
  getPatientById,
  updatePatient,
};
