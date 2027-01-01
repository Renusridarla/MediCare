import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  ShieldCheck,
  Stethoscope,
  Clock,
  HeartPulse,
  Baby,
  Bone,
  Sparkles,
  Activity,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import api from '../api/axios';
import { formatCurrency, getInitials } from '../utils/formatters';

const FEATURES = [
  {
    icon: CalendarCheck,
    title: 'Smart Slot Booking',
    description: 'Browse live doctor availability and book time slots with automatic duplicate-booking prevention.',
  },
  {
    icon: Stethoscope,
    title: 'Doctor Consultations',
    description: 'Approve or reject appointments, record clinical notes, diagnoses, vitals, and demo prescriptions.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Security',
    description: 'JWT authentication with bcrypt-hashed passwords and protected dashboards for every clinic role.',
  },
  {
    icon: Clock,
    title: 'Complete History',
    description: 'Patients and authorized doctors can access past appointments and consultation records anytime.',
  },
];

const DEPT_CARDS = [
  { name: 'Cardiology', icon: HeartPulse, desc: 'Heart screenings, ECG & hypertension care' },
  { name: 'General Medicine', icon: Activity, desc: 'Primary care, wellness & chronic care' },
  { name: 'Pediatrics', icon: Baby, desc: 'Child health, growth checks & immunizations' },
  { name: 'Dermatology', icon: Sparkles, desc: 'Skin conditions, allergies & screenings' },
  { name: 'Orthopedics', icon: Bone, desc: 'Joint care, back pain & sports injuries' },
];

const LandingPage = () => {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    api
      .get('/doctors')
      .then((res) => setDoctors((res.data.doctors || []).slice(0, 4)))
      .catch(() => setDoctors([]));
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <PublicNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-teal-50 via-white to-slate-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-100/80 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
              Modern Mini Clinic Management
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Seamless healthcare scheduling for{' '}
              <span className="text-teal-700">patients, doctors & admins</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Book verified doctors, manage clinic appointments without double-bookings, and maintain structured
              consultation records inside one clean, role-protected workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-primary px-6 py-3 text-sm">
                Book an Appointment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/doctors" className="btn-secondary px-6 py-3 text-sm">
                Browse Doctors
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" /> Zero duplicate bookings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" /> Digital prescriptions (demo)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" /> JWT + Bcrypt secured
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="card overflow-hidden border-slate-200/80 p-6 shadow-xl shadow-teal-900/5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Live Clinic Overview</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900">MediCare Health Center</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  Open Today
                </span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-teal-50 p-4 text-center">
                  <p className="text-2xl font-bold text-teal-800">5+</p>
                  <p className="mt-0.5 text-xs font-medium text-teal-700">Departments</p>
                </div>
                <div className="rounded-xl bg-sky-50 p-4 text-center">
                  <p className="text-2xl font-bold text-sky-800">12</p>
                  <p className="mt-0.5 text-xs font-medium text-sky-700">Daily Slots</p>
                </div>
                <div className="rounded-xl bg-slate-100 p-4 text-center">
                  <p className="text-2xl font-bold text-slate-800">3</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-600">User Roles</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                      AS
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Dr. Ananya Sharma</p>
                      <p className="text-xs text-slate-500">Cardiology • Next slot 11:30 AM</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-teal-700">Available</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-700 text-xs font-bold text-white">
                      RM
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Dr. Rohan Mehta</p>
                      <p className="text-xs text-slate-500">General Medicine • Next slot 10:00 AM</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-teal-700">Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Everything a modern clinic needs
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Streamlined workflows connecting reception, physicians, and patients in real time.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Departments */}
      <section id="services" className="border-y border-slate-100 bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Clinic Departments
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Choose from experienced specialists across core outpatient departments.
              </p>
            </div>
            <Link to="/doctors" className="text-sm font-semibold text-teal-700 hover:text-teal-800">
              View all specialists →
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {DEPT_CARDS.map(({ name, icon: Icon, desc }) => (
              <Link
                key={name}
                to={`/doctors?department=${encodeURIComponent(name)}`}
                className="card group p-5 transition hover:border-teal-300 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">{name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured doctors */}
      {doctors.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Meet Our Doctors
              </h2>
              <p className="mt-2 text-sm text-slate-600">Trusted clinicians ready to help with your visit.</p>
            </div>
            <Link to="/doctors" className="btn-secondary">
              Explore Directory
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((doc) => (
              <div key={doc._id} className="card flex flex-col p-5 transition hover:shadow-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                    {getInitials(doc.name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900">{doc.name}</h3>
                    <p className="truncate text-xs font-medium text-teal-700">{doc.department}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-500">{doc.specialization}</p>
                <p className="mt-1 text-xs text-slate-500">{doc.qualifications}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-sm font-bold text-slate-900">{formatCurrency(doc.consultationFee)}</span>
                  <Link
                    to={`/patient/book?doctorId=${doc._id}`}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    Book →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white">
            <Stethoscope className="h-5 w-5 text-teal-400" />
            <span className="font-bold">MediCare Clinic Management System</span>
          </div>
          <p className="text-xs">Demo application built with React, Tailwind CSS, Node.js, Express & MongoDB.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
