const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const buildUserPayload = async (user) => {
  const payload = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  if (user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: user._id });
    payload.doctorId = doctor?._id || null;
    payload.profile = doctor || null;
  } else if (user.role === 'patient') {
    const patient = await Patient.findOne({ userId: user._id });
    payload.patientId = patient?._id || null;
    payload.profile = patient || null;
  }

  return payload;
};

// POST /api/auth/register — Patient self-registration
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, dateOfBirth, gender, bloodGroup, address, emergencyContact } =
      req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'patient',
    });

    await Patient.create({
      userId: user._id,
      name,
      email: user.email,
      phone: phone || '',
      dateOfBirth: dateOfBirth || '',
      gender: gender || 'prefer_not_to_say',
      bloodGroup: bloodGroup || '',
      address: address || '',
      emergencyContact: emergencyContact || '',
    });

    const token = generateToken(user);
    const userData = await buildUserPayload(user);

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: userData,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated. Contact the administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    const userData = await buildUserPayload(user);

    res.json({
      message: 'Login successful.',
      token,
      user: userData,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout (stateless JWT — client clears token)
const logout = async (_req, res) => {
  res.json({ message: 'Logged out successfully.' });
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const userData = await buildUserPayload(req.user);
    res.json({ user: userData });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getMe };
