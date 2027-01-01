import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, CheckCircle2, Users, ClipboardCheck, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getErrorMessage } from '../../utils/formatters';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/doctor')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout title="Doctor Dashboard" subtitle="Manage your schedule and consultations">
        <LoadingSpinner label="Loading schedule..." />
      </Layout>
    );
  }

  const stats = data?.stats || {};
  const upcoming = data?.upcomingAppointments || [];

  return (
    <Layout
      title={`Welcome, ${user?.name || 'Doctor'}`}
      subtitle={user?.profile ? `${user.profile.department} • ${user.profile.specialization}` : 'Doctor Portal'}
      actions={
        <Link to="/doctor/appointments" className="btn-primary text-xs sm:text-sm">
          View Appointments
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Pending Requests" value={stats.pendingAppointments ?? 0} subtitle="Need approval" icon={Clock} tone="amber" />
        <StatCard title="Approved Upcoming" value={stats.approvedAppointments ?? 0} subtitle={`${stats.todayAppointments ?? 0} today`} icon={CalendarDays} tone="blue" />
        <StatCard title="Completed Visits" value={stats.completedAppointments ?? 0} subtitle={`${stats.totalConsultations ?? 0} notes saved`} icon={CheckCircle2} tone="emerald" />
        <StatCard title="My Patients" value={stats.totalPatients ?? 0} subtitle="Unique patients" icon={Users} tone="teal" />
      </div>

      <div className="card mt-6">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Upcoming Assigned Appointments</h2>
            <p className="text-xs text-slate-500">Review pending requests or record consultation details</p>
          </div>
          <Link to="/doctor/appointments" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800">
            Manage all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {upcoming.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ClipboardCheck className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">No upcoming appointments</p>
              <p className="mt-1 text-xs text-slate-500">You are all caught up with your schedule.</p>
            </div>
          ) : (
            upcoming.map((appt) => (
              <div key={appt._id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{appt.patientId?.name}</p>
                    <StatusBadge status={appt.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{appt.reason}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatDate(appt.appointmentDate)} at {appt.appointmentTime} • {appt.patientId?.phone || appt.patientId?.email}
                  </p>
                </div>
                <Link to="/doctor/appointments" className="btn-secondary shrink-0 px-3.5 py-2 text-xs">
                  Open in Schedule
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default DoctorDashboard;
