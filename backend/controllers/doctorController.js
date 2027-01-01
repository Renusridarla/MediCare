const User = require('../models/User');
const Doctor = require('../models/Doctor');

// GET /api/doctors — Public list (supports ?department=&search=&includeInactive=true for admin)
const getDoctors = async (req, res, next) => {
  try {
    const { department, search, includeInactive } = req.query;
    const filter = {};

    if (includeInactive !== 'true') {
      filter.isActive = true;
    }

    if (department && department !== 'all') {
      filter.department = new RegExp(`^${department.trim()}$`, 'i');
    }

    if (search && search.trim()) {
      const rx = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: rx }, { specialization: rx }, { department: rx }, { qualifications: rx }];
    }

    const doctors = await Doctor.find(filter).sort({ createdAt: -1 });
    const departments = await Doctor.distinct('department');

    res.json({
      count: doctors.length,
      departments: departments.sort(),
      doctors,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/doctors/:id
const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }
    res.json({ doctor });
  } catch (err) {
    next(err);
  }
};

// POST /api/doctors — Admin only
const createDoctor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      department,
      specialization,
      qualifications,
      experienceYears,
      consultationFee,
      bio,
      availability,
    } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'A user account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: password || 'Doctor@123',
      role: 'doctor',
    });

    const doctor = await Doctor.create({
      userId: user._id,
      name,
      email: user.email,
      phone: phone || '',
      department,
      specialization,
      qualifications: qualifications || 'MBBS',
      experienceYears: Number(experienceYears) || 0,
      consultationFee: Number(consultationFee),
      bio: bio || '',
      availability: {
        days:
          availability?.days?.length > 0
            ? availability.days
            : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        startTime: availability?.startTime || '09:00 AM',
        endTime: availability?.endTime || '05:00 PM',
        timeSlots:
          availability?.timeSlots?.length > 0 ? availability.timeSlots : Doctor.DEFAULT_TIME_SLOTS,
      },
      isActive: true,
    });

    res.status(201).json({
      message: 'Doctor added successfully.',
      doctor,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/doctors/:id — Admin only (or doctor updating own limited bio/phone/availability)
const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isSelf = req.user.role === 'doctor' && String(doctor.userId) === String(req.user._id);

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ message: 'You are not authorized to update this doctor.' });
    }

    const allowedFields = isAdmin
      ? [
          'name',
          'phone',
          'department',
          'specialization',
          'qualifications',
          'experienceYears',
          'consultationFee',
          'bio',
          'availability',
          'isActive',
        ]
      : ['phone', 'bio', 'availability'];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'availability') {
          doctor.availability = {
            days: req.body.availability.days || doctor.availability.days,
            startTime: req.body.availability.startTime || doctor.availability.startTime,
            endTime: req.body.availability.endTime || doctor.availability.endTime,
            timeSlots: req.body.availability.timeSlots || doctor.availability.timeSlots,
          };
        } else if (field === 'experienceYears' || field === 'consultationFee') {
          doctor[field] = Number(req.body[field]);
        } else {
          doctor[field] = req.body[field];
        }
      }
    }

    await doctor.save();

    // Sync name and active status back to User document
    const userUpdates = {};
    if (isAdmin && req.body.name !== undefined) userUpdates.name = doctor.name;
    if (isAdmin && req.body.isActive !== undefined) userUpdates.isActive = doctor.isActive;
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(doctor.userId, userUpdates);
    }

    res.json({
      message: 'Doctor updated successfully.',
      doctor,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/doctors/:id/status — Admin toggle active/inactive
const toggleDoctorStatus = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    doctor.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !doctor.isActive;
    await doctor.save();
    await User.findByIdAndUpdate(doctor.userId, { isActive: doctor.isActive });

    res.json({
      message: `Doctor ${doctor.isActive ? 'activated' : 'deactivated'} successfully.`,
      doctor,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/doctors/:id — Admin hard delete or soft deactivate (?hard=true)
const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    if (req.query.hard === 'true') {
      await User.findByIdAndDelete(doctor.userId);
      await doctor.deleteOne();
      return res.json({ message: 'Doctor permanently deleted.' });
    }

    doctor.isActive = false;
    await doctor.save();
    await User.findByIdAndUpdate(doctor.userId, { isActive: false });

    res.json({
      message: 'Doctor deactivated successfully.',
      doctor,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  toggleDoctorStatus,
  deleteDoctor,
};
