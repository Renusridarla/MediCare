require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Consultation = require('../models/Consultation');

const seedData = async () => {
  await connectDB();

  console.log('Clearing existing clinic data...');
  await Promise.all([
    User.deleteMany({}),
    Doctor.deleteMany({}),
    Patient.deleteMany({}),
    Appointment.deleteMany({}),
    Consultation.deleteMany({}),
  ]);

  console.log('Creating admin user...');
  await User.create({
    name: 'Clinic Administrator',
    email: 'admin@medicare.com',
    password: 'Password123!',
    role: 'admin',
  });

  console.log('Creating doctors...');
  const doctorsInput = [
    {
      name: 'Dr. Ananya Sharma',
      email: 'ananya.sharma@medicare.com',
      phone: '+91 98765 43210',
      department: 'Cardiology',
      specialization: 'Interventional Cardiologist',
      qualifications: 'MBBS, MD, DM (Cardiology)',
      experienceYears: 12,
      consultationFee: 800,
      bio: 'Specialist in preventive cardiology, hypertension management, and non-invasive cardiac diagnostics.',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    {
      name: 'Dr. Rohan Mehta',
      email: 'rohan.mehta@medicare.com',
      phone: '+91 98765 43211',
      department: 'General Medicine',
      specialization: 'Internal Medicine Physician',
      qualifications: 'MBBS, MD (General Medicine)',
      experienceYears: 9,
      consultationFee: 500,
      bio: 'Focused on comprehensive primary care, diabetes management, seasonal infections, and wellness checks.',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    {
      name: 'Dr. Priya Nair',
      email: 'priya.nair@medicare.com',
      phone: '+91 98765 43212',
      department: 'Pediatrics',
      specialization: 'Child Health & Immunization',
      qualifications: 'MBBS, DCH, MD (Pediatrics)',
      experienceYears: 10,
      consultationFee: 600,
      bio: 'Dedicated to newborn care, childhood vaccinations, growth monitoring, and pediatric nutrition.',
      days: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    {
      name: 'Dr. Vikram Rao',
      email: 'vikram.rao@medicare.com',
      phone: '+91 98765 43213',
      department: 'Dermatology',
      specialization: 'Clinical Dermatologist',
      qualifications: 'MBBS, MD (Dermatology)',
      experienceYears: 7,
      consultationFee: 650,
      bio: 'Treats skin allergies, eczema, acne, hair disorders, and provides preventive skin screenings.',
      days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    {
      name: 'Dr. Kavita Iyer',
      email: 'kavita.iyer@medicare.com',
      phone: '+91 98765 43214',
      department: 'Orthopedics',
      specialization: 'Joint & Sports Injury Specialist',
      qualifications: 'MBBS, MS (Orthopedics)',
      experienceYears: 14,
      consultationFee: 750,
      bio: 'Experienced in treating fractures, arthritis, back pain, and sports-related musculoskeletal injuries.',
      days: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
    },
  ];

  const createdDoctors = [];
  for (const d of doctorsInput) {
    const user = await User.create({
      name: d.name,
      email: d.email,
      password: 'Password123!',
      role: 'doctor',
    });
    const doctor = await Doctor.create({
      userId: user._id,
      name: d.name,
      email: d.email,
      phone: d.phone,
      department: d.department,
      specialization: d.specialization,
      qualifications: d.qualifications,
      experienceYears: d.experienceYears,
      consultationFee: d.consultationFee,
      bio: d.bio,
      availability: {
        days: d.days,
        startTime: '09:00 AM',
        endTime: '05:00 PM',
        timeSlots: Doctor.DEFAULT_TIME_SLOTS,
      },
      isActive: true,
    });
    createdDoctors.push(doctor);
  }

  console.log('Creating patients...');
  const patientsInput = [
    {
      name: 'Aarav Patel',
      email: 'aarav.patel@example.com',
      phone: '+91 91234 56780',
      dateOfBirth: '1994-06-15',
      gender: 'male',
      bloodGroup: 'O+',
      address: '42 Green Park Residency, Bengaluru',
      emergencyContact: 'Meera Patel (+91 91234 56700)',
      medicalHistory: 'Mild seasonal allergies',
    },
    {
      name: 'Sneha Reddy',
      email: 'sneha.reddy@example.com',
      phone: '+91 91234 56781',
      dateOfBirth: '1989-11-03',
      gender: 'female',
      bloodGroup: 'A+',
      address: '18 Jubilee Hills, Hyderabad',
      emergencyContact: 'Kiran Reddy (+91 91234 56701)',
      medicalHistory: 'History of migraine',
    },
    {
      name: 'Arjun Verma',
      email: 'arjun.verma@example.com',
      phone: '+91 91234 56782',
      dateOfBirth: '1982-02-22',
      gender: 'male',
      bloodGroup: 'B+',
      address: '105 Indiranagar, Bengaluru',
      emergencyContact: 'Neha Verma (+91 91234 56702)',
      medicalHistory: 'Mild hypertension under observation',
    },
    {
      name: 'Divya Krishnan',
      email: 'divya.krishnan@example.com',
      phone: '+91 91234 56783',
      dateOfBirth: '1998-09-10',
      gender: 'female',
      bloodGroup: 'AB+',
      address: '7 Anna Nagar, Chennai',
      emergencyContact: 'Ramesh Krishnan (+91 91234 56703)',
      medicalHistory: 'None reported',
    },
  ];

  const createdPatients = [];
  for (const p of patientsInput) {
    const user = await User.create({
      name: p.name,
      email: p.email,
      password: 'Password123!',
      role: 'patient',
    });
    const patient = await Patient.create({
      userId: user._id,
      ...p,
    });
    createdPatients.push(patient);
  }

  console.log('Creating appointments and consultations...');
  const appointmentsData = [
    {
      patientId: createdPatients[0]._id,
      doctorId: createdDoctors[1]._id,
      appointmentDate: '2026-12-20',
      appointmentTime: '10:00 AM',
      reason: 'Annual health checkup and fatigue review',
      status: 'completed',
    },
    {
      patientId: createdPatients[2]._id,
      doctorId: createdDoctors[0]._id,
      appointmentDate: '2026-12-22',
      appointmentTime: '11:30 AM',
      reason: 'Routine blood pressure and ECG follow-up',
      status: 'completed',
    },
    {
      patientId: createdPatients[1]._id,
      doctorId: createdDoctors[3]._id,
      appointmentDate: '2027-01-03',
      appointmentTime: '02:00 PM',
      reason: 'Persistent dry skin rash on forearms',
      status: 'approved',
    },
    {
      patientId: createdPatients[0]._id,
      doctorId: createdDoctors[0]._id,
      appointmentDate: '2027-01-04',
      appointmentTime: '11:00 AM',
      reason: 'Occasional palpitations during workouts',
      status: 'pending',
    },
    {
      patientId: createdPatients[3]._id,
      doctorId: createdDoctors[1]._id,
      appointmentDate: '2027-01-05',
      appointmentTime: '09:30 AM',
      reason: 'Mild fever and sore throat since yesterday',
      status: 'pending',
    },
    {
      patientId: createdPatients[1]._id,
      doctorId: createdDoctors[4]._id,
      appointmentDate: '2027-01-06',
      appointmentTime: '03:00 PM',
      reason: 'Lower back stiffness after prolonged desk work',
      status: 'approved',
    },
    {
      patientId: createdPatients[3]._id,
      doctorId: createdDoctors[2]._id,
      appointmentDate: '2026-12-28',
      appointmentTime: '04:00 PM',
      reason: 'General consultation inquiry',
      status: 'cancelled',
      statusNote: 'Cancelled by patient',
    },
  ];

  const createdAppointments = await Appointment.insertMany(appointmentsData);

  await Consultation.create([
    {
      appointmentId: createdAppointments[0]._id,
      doctorId: createdDoctors[1]._id,
      patientId: createdPatients[0]._id,
      diagnosis: 'Mild Vitamin D deficiency and seasonal fatigue',
      notes:
        'Patient reports feeling fatigued over the last 3 weeks. General physical exam normal. Recommended blood panel and vitamin supplementation.',
      prescription: [
        {
          medicine: 'Cholecalciferol (Vitamin D3)',
          dosage: '60,000 IU',
          frequency: 'Once weekly',
          duration: '8 weeks',
          instructions: 'Take after a meal with water',
        },
        {
          medicine: 'Multivitamin Tablet',
          dosage: '1 tablet',
          frequency: 'Once daily',
          duration: '30 days',
          instructions: 'After breakfast',
        },
      ],
      vitals: { bloodPressure: '118/76 mmHg', temperature: '98.4°F', pulse: '72 bpm', weight: '71 kg' },
      followUpDate: '2027-02-20',
    },
    {
      appointmentId: createdAppointments[1]._id,
      doctorId: createdDoctors[0]._id,
      patientId: createdPatients[2]._id,
      diagnosis: 'Stage 1 Essential Hypertension (well-controlled)',
      notes:
        'ECG shows normal sinus rhythm. Blood pressure improved with low-sodium diet and regular brisk walking. Continue lifestyle modifications and monitor weekly.',
      prescription: [
        {
          medicine: 'Amlodipine (Demo)',
          dosage: '5 mg',
          frequency: 'Once daily',
          duration: '30 days',
          instructions: 'Take in the morning at the same time',
        },
      ],
      vitals: { bloodPressure: '132/84 mmHg', temperature: '98.2°F', pulse: '76 bpm', weight: '79 kg' },
      followUpDate: '2027-01-22',
    },
  ]);

  console.log('\nSeed completed successfully!');
  console.log('Demo Accounts (Password for all: Password123!):');
  console.log('  Admin  : admin@medicare.com');
  console.log('  Doctor : ananya.sharma@medicare.com (Cardiology)');
  console.log('  Doctor : rohan.mehta@medicare.com (General Medicine)');
  console.log('  Patient: aarav.patel@example.com');
  console.log('  Patient: sneha.reddy@example.com\n');

  await mongoose.connection.close();
};

seedData().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
