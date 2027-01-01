import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, CheckCircle2, FileText, PlusCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getErrorMessage } from '../../utils/formatters';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/patient')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout title="Patient Dashboard" subtitle="Your appointments and health records">
        <LoadingSpinner label="Loading your portal..." />
      </Layout>
    );
  }

  const stats = data?.stats || {};
  const upcoming = data?.upcomingAppointments || [];
  const consultations = data?.recentConsultations || [];

  return (
    <Layout
      title={`Welcome, ${user?.name || 'Patient'}`}
      subtitle="Manage your appointments, consultations, and profile"
      actions={
        <Link to="/patient/book" className="btn-primary text-xs sm:text-sm">
          <PlusCircle className="h-4 w-4" />
          Book Appointment
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Bookings" value={stats.totalAppointments ?? 0} subtitle="All appointments" icon={CalendarDays} tone="teal" />
        <StatCard title="Pending" value={stats.pendingAppointments ?? 0} subtitle="Awaiting approval" icon={Clock} tone="amber" />
        <StatCard title="Approved" value={stats.approvedAppointments ?? 0} subtitle="Upcoming confirmed" icon={CheckCircle2} tone="blue" />
        <StatCard title="Consultations" value={stats.totalConsultations ?? 0} subtitle="Completed notes" icon={FileText} tone="emerald" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">Upcoming Appointments</h2>
            <Link to="/patient/appointments" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800">
              View history <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {upcoming.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">No upcoming appointments.</p>
                <Link to="/patient/book" className="btn-primary mt-4 text-xs">
                  Book your first visit
                </Link>
              </div>
            ) : (
              upcoming.map((a) => (
                <div key={a._id} className="flex items-center justify-between gap-3 px-6 py-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{a.doctorId?.name}</p>
                    <p className="text-xs text-teal-700">{a.doctorId?.department}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDate(a.appointmentDate)} at {a.appointmentTime}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">Recent Consultation Notes</h2>
            <Link to="/patient/appointments" className="text-xs font-semibold text-teal-700 hover:text-teal-800">
              See details
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {consultations.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-slate-500">
                Completed consultation summaries will appear here.
              </div>
            ) : (
              consultations.map((c) => (
                <div key={c._id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-900">{c.diagnosis}</p>
                    <span className="text-xs text-slate-500">{formatDate(c.appointmentId?.appointmentDate)}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-teal-700">{c.doctorId?.name}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{c.notes}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDashboard;
