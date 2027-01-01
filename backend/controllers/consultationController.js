const Consultation = require('../models/Consultation');
const Appointment = require('../models/Appointment');

// POST /api/consultations — Doctor creates or updates consultation for assigned appointment
const upsertConsultation = async (req, res, next) => {
  try {
    const { appointmentId, notes, diagnosis, prescription, vitals, followUpDate } = req.body;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    if (req.user.role === 'doctor' && String(appointment.doctorId) !== String(req.doctor?._id)) {
      return res.status(403).json({ message: 'You can only add consultations for your own appointments.' });
    }

    if (['cancelled', 'rejected'].includes(appointment.status)) {
      return res.status(400).json({ message: 'Cannot add consultation notes to a cancelled or rejected appointment.' });
    }

    const cleanPrescription = Array.isArray(prescription)
      ? prescription.filter((item) => item && item.medicine && item.medicine.trim())
      : [];

    let consultation = await Consultation.findOne({ appointmentId: appointment._id });
    let isNew = false;

    if (consultation) {
      consultation.notes = notes;
      consultation.diagnosis = diagnosis;
      consultation.prescription = cleanPrescription;
      consultation.vitals = vitals || consultation.vitals;
      consultation.followUpDate = followUpDate !== undefined ? followUpDate : consultation.followUpDate;
      await consultation.save();
    } else {
      isNew = true;
      consultation = await Consultation.create({
        appointmentId: appointment._id,
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        notes,
        diagnosis,
        prescription: cleanPrescription,
        vitals: vitals || {},
        followUpDate: followUpDate || '',
      });
    }

    // Mark appointment as completed when consultation is saved
    if (appointment.status !== 'completed') {
      appointment.status = 'completed';
      await appointment.save();
    }

    const populated = await Consultation.findById(consultation._id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime reason status');

    res.status(isNew ? 201 : 200).json({
      message: isNew ? 'Consultation recorded and appointment marked completed.' : 'Consultation updated successfully.',
      consultation: populated,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/consultations — Scoped by role
const getConsultations = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role === 'doctor') {
      if (!req.doctor) return res.json({ count: 0, consultations: [] });
      filter.doctorId = req.doctor._id;
    } else if (req.user.role === 'patient') {
      if (!req.patient) return res.json({ count: 0, consultations: [] });
      filter.patientId = req.patient._id;
    }

    const consultations = await Consultation.find(filter)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime reason status')
      .sort({ createdAt: -1 });

    res.json({ count: consultations.length, consultations });
  } catch (err) {
    next(err);
  }
};

// GET /api/consultations/appointment/:appointmentId
const getByAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isDoctor = req.user.role === 'doctor' && String(appointment.doctorId) === String(req.doctor?._id);
    const isPatient = req.user.role === 'patient' && String(appointment.patientId) === String(req.patient?._id);

    if (!isAdmin && !isDoctor && !isPatient) {
      return res.status(403).json({ message: 'Not authorized to view this consultation.' });
    }

    const consultation = await Consultation.findOne({ appointmentId: appointment._id })
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime reason status');

    res.json({ consultation: consultation || null });
  } catch (err) {
    next(err);
  }
};

module.exports = { upsertConsultation, getConsultations, getByAppointment };
