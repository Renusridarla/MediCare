import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DoctorsPage from './pages/DoctorsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManagePatients from './pages/admin/ManagePatients';
import ManageAppointments from './pages/admin/ManageAppointments';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorPatients from './pages/doctor/DoctorPatients';

import PatientDashboard from './pages/patient/PatientDashboard';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import PatientProfile from './pages/patient/PatientProfile';

const App = () => (
  <Routes>
    {/* Public routes */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/doctors" element={<DoctorsPage />} />

    {/* Admin protected routes */}
    <Route
      path="/admin"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/doctors"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ManageDoctors />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/patients"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ManagePatients />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/appointments"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ManageAppointments />
        </ProtectedRoute>
      }
    />

    {/* Doctor protected routes */}
    <Route
      path="/doctor"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/doctor/appointments"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorAppointments />
        </ProtectedRoute>
      }
    />
    <Route
      path="/doctor/patients"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorPatients />
        </ProtectedRoute>
      }
    />

    {/* Patient protected routes */}
    <Route
      path="/patient"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <PatientDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/book"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <BookAppointment />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/appointments"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <MyAppointments />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/profile"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <PatientProfile />
        </ProtectedRoute>
      }
    />

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
