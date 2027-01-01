const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Consultation = require('../models/Consultation');

// GET /api/appointments/availability?doctorId=...&date=YYYY-MM-DD
const getDoctorAvailability = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({ message: 'doctorId and date are required.' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      return res.status(404).json({ message: 'Active doctor not found.' });
    }

    const booked = await Appointment.find({
      doctorId,
      appointmentDate: date,
      status: { $in: ['pending', 'approved', 'completed'] },
    }).select('appointmentTime status');

    const bookedSlots = booked.map((a) => a.appointmentTime);
    const allSlots = doctor.availability?.timeSlots?.length
      ? doctor.availability.timeSlots
      : Doctor.DEFAULT_TIME_SLOTS;

    const slots = allSlots.map((time) => ({
      time,
      available: !bookedSlots.includes(time),
    }));

    res.json({ doctorId, date, slots, bookedSlots });
  } catch (err) {
    next(err);
  }
};

// POST /api/appointments — Patient (or Admin) books an appointment
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, appointmentTime, reason } = req.body;
    let { patientId } = req.body;

    if (req.user.role === 'patient') {
      if (!req.patient) {
        return res.status(404).json({ message: 'Patient profile not found.' });
      }
      patientId = req.patient._id;
    } else if (req.user.role === 'admin') {
      if (!patientId) {
        return res.status(400).json({ message: 'patientId is required when booking as admin.' });
      }
      const patientExists = await Patient.exists({ _id: patientId });
      if (!patientExists) {
        return res.status(404).json({ message: 'Selected patient not found.' });
      }
    } else {
      return res.status(403).json({ message: 'Only patients and admins can book appointments.' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      return res.status(404).json({ message: 'Selected doctor is not available.' });
    }

    // Explicit pre-check to prevent duplicate booking for same doctor & time slot
    const existing = await Appointment.findOne({
      doctorId,
      appointmentDate,
      appointmentTime,
      status: { $in: ['pending', 'approved', 'completed'] },
    });

    if (existing) {
      return res.status(409).json({
        message: `Dr. ${doctor.name} is already booked on ${appointmentDate} at ${appointmentTime}. Please choose another slot.`,
      });
    }

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      appointmentDate,
      appointmentTime,
      reason,
      status: 'pending',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization consultationFee');

    res.status(201).json({
      message: 'Appointment booked successfully.',
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/appointments — Scoped by role
const getAppointments = async (req, res, next) => {
  try {
    const { status, date, doctorId, patientId } = req.query;
    const filter = {};

    if (req.user.role === 'patient') {
      if (!req.patient) return res.json({ count: 0, appointments: [] });
      filter.patientId = req.patient._id;
    } else if (req.user.role === 'doctor') {
      if (!req.doctor) return res.json({ count: 0, appointments: [] });
      filter.doctorId = req.doctor._id;
    } else if (req.user.role === 'admin') {
      if (doctorId) filter.doctorId = doctorId;
      if (patientId) filter.patientId = patientId;
    }

    if (status && status !== 'all') filter.status = status;
    if (date) filter.appointmentDate = date;

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup medicalHistory')
      .populate('doctorId', 'name department specialization consultationFee qualifications')
      .sort({ appointmentDate: -1, createdAt: -1 });

    // Attach consultation info if exists
    const appointmentIds = appointments.map((a) => a._id);
    const consultations = await Consultation.find({ appointmentId: { $in: appointmentIds } });
    const consultationMap = new Map(consultations.map((c) => [String(c.appointmentId), c]));

    const result = appointments.map((appt) => ({
      ...appt.toObject(),
      consultation: consultationMap.get(String(appt._id)) || null,
    }));

    res.json({ count: result.length, appointments: result });
  } catch (err) {
    next(err);
  }
};

// GET /api/appointments/:id
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup address emergencyContact medicalHistory')
      .populate('doctorId', 'name department specialization consultationFee qualifications phone');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwnerPatient =
      req.user.role === 'patient' && String(appointment.patientId._id) === String(req.patient?._id);
    const isAssignedDoctor =
      req.user.role === 'doctor' && String(appointment.doctorId._id) === String(req.doctor?._id);

    if (!isAdmin && !isOwnerPatient && !isAssignedDoctor) {
      return res.status(403).json({ message: 'You are not authorized to view this appointment.' });
    }

    const consultation = await Consultation.findOne({ appointmentId: appointment._id });
    res.json({ appointment, consultation });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/appointments/:id/status — Doctor approves/rejects; Admin updates status
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, statusNote } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    if (req.user.role === 'doctor') {
      if (String(appointment.doctorId) !== String(req.doctor?._id)) {
        return res.status(403).json({ message: 'You can only manage your own appointments.' });
      }
      if (!['approved', 'rejected', 'completed'].includes(status)) {
        return res.status(400).json({ message: 'Doctors can set status to approved, rejected, or completed.' });
      }
      if (appointment.status === 'cancelled') {
        return res.status(400).json({ message: 'Cannot update a cancelled appointment.' });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to change appointment status.' });
    }

    appointment.status = status;
    if (statusNote !== undefined) appointment.statusNote = statusNote;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization consultationFee');

    res.json({
      message: `Appointment marked as ${status}.`,
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/appointments/:id/cancel — Patient cancels own appointment, or Admin
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner =
      req.user.role === 'patient' && String(appointment.patientId) === String(req.patient?._id);

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'You are not authorized to cancel this appointment.' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Completed appointments cannot be cancelled.' });
    }
    if (appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'Appointment is already cancelled.' });
    }

    appointment.status = 'cancelled';
    appointment.statusNote = req.body.statusNote || `Cancelled by ${req.user.role}`;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name department specialization consultationFee');

    res.json({
      message: 'Appointment cancelled successfully.',
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDoctorAvailability,
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
};
