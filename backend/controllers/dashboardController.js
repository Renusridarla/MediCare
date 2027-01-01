const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Consultation = require('../models/Consultation');

// GET /api/dashboard/admin
const getAdminDashboard = async (_req, res, next) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      activeDoctors,
      totalAppointments,
      pendingAppointments,
      approvedAppointments,
      completedAppointments,
      cancelledAppointments,
      rejectedAppointments,
      recentAppointments,
      departmentStats,
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'approved' }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ status: 'rejected' }),
      Appointment.find()
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name department specialization')
        .sort({ createdAt: -1 })
        .limit(8),
      Doctor.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      stats: {
        totalPatients,
        totalDoctors,
        activeDoctors,
        totalAppointments,
        pendingAppointments,
        approvedAppointments,
        completedAppointments,
        cancelledAppointments,
        rejectedAppointments,
      },
      recentAppointments,
      departmentStats: departmentStats.map((d) => ({ department: d._id, count: d.count })),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/doctor
const getDoctorDashboard = async (req, res, next) => {
  try {
    if (!req.doctor) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const doctorId = req.doctor._id;
    const today = new Date().toISOString().split('T')[0];

    const [
      totalAppointments,
      pendingAppointments,
      approvedAppointments,
      completedAppointments,
      todayAppointments,
      uniquePatients,
      totalConsultations,
      upcomingAppointments,
    ] = await Promise.all([
      Appointment.countDocuments({ doctorId }),
      Appointment.countDocuments({ doctorId, status: 'pending' }),
      Appointment.countDocuments({ doctorId, status: 'approved' }),
      Appointment.countDocuments({ doctorId, status: 'completed' }),
      Appointment.countDocuments({ doctorId, appointmentDate: today, status: { $in: ['pending', 'approved'] } }),
      Appointment.distinct('patientId', { doctorId }),
      Consultation.countDocuments({ doctorId }),
      Appointment.find({ doctorId, status: { $in: ['pending', 'approved'] } })
        .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
        .sort({ appointmentDate: 1, appointmentTime: 1 })
        .limit(6),
    ]);

    res.json({
      stats: {
        totalAppointments,
        pendingAppointments,
        approvedAppointments,
        completedAppointments,
        todayAppointments,
        totalPatients: uniquePatients.length,
        totalConsultations,
      },
      upcomingAppointments,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/patient
const getPatientDashboard = async (req, res, next) => {
  try {
    if (!req.patient) {
      return res.status(404).json({ message: 'Patient profile not found.' });
    }

    const patientId = req.patient._id;

    const [
      totalAppointments,
      pendingAppointments,
      approvedAppointments,
      completedAppointments,
      totalConsultations,
      upcomingAppointments,
      recentConsultations,
    ] = await Promise.all([
      Appointment.countDocuments({ patientId }),
      Appointment.countDocuments({ patientId, status: 'pending' }),
      Appointment.countDocuments({ patientId, status: 'approved' }),
      Appointment.countDocuments({ patientId, status: 'completed' }),
      Consultation.countDocuments({ patientId }),
      Appointment.find({ patientId, status: { $in: ['pending', 'approved'] } })
        .populate('doctorId', 'name department specialization consultationFee')
        .sort({ appointmentDate: 1, appointmentTime: 1 })
        .limit(5),
      Consultation.find({ patientId })
        .populate('doctorId', 'name department specialization')
        .populate('appointmentId', 'appointmentDate appointmentTime reason')
        .sort({ createdAt: -1 })
        .limit(3),
    ]);

    res.json({
      stats: {
        totalAppointments,
        pendingAppointments,
        approvedAppointments,
        completedAppointments,
        totalConsultations,
      },
      upcomingAppointments,
      recentConsultations,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAdminDashboard, getDoctorDashboard, getPatientDashboard };
