import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Stethoscope,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/axios';
import { formatDate, getErrorMessage } from '../../utils/formatters';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/admin')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout title="Admin Dashboard" subtitle="Overview of clinic operations and appointments">
        <LoadingSpinner label="Loading clinic metrics..." />
      </Layout>
    );
  }

  const stats = data?.stats || {};
  const recent = data?.recentAppointments || [];
  const deptStats = data?.departmentStats || [];

  return (
    <Layout
      title="Admin Dashboard"
      subtitle="Overview of clinic operations, staff, and appointments"
      actions={
        <Link to="/admin/doctors" className="btn-primary text-xs sm:text-sm">
          Manage Doctors
        </Link>
      }
    >
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard title="Total Patients" value={stats.totalPatients ?? 0} subtitle="Registered patients" icon={Users} tone="teal" />
        <StatCard
          title="Total Doctors"
          value={stats.totalDoctors ?? 0}
          subtitle={`${stats.activeDoctors ?? 0} active`}
          icon={Stethoscope}
          tone="blue"
        />
        <StatCard title="Total Appointments" value={stats.totalAppointments ?? 0} subtitle="All-time bookings" icon={CalendarDays} tone="indigo" />
        <StatCard title="Pending" value={stats.pendingAppointments ?? 0} subtitle="Awaiting review" icon={Clock} tone="amber" />
        <StatCard title="Completed" value={stats.completedAppointments ?? 0} subtitle="Consultations done" icon={CheckCircle2} tone="emerald" />
      </div>

      {/* Main grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Recent appointments */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Appointments</h2>
              <p className="text-xs text-slate-500">Latest bookings submitted across the clinic</p>
            </div>
            <Link to="/admin/appointments" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Patient</th>
                  <th className="px-6 py-3">Doctor</th>
                  <th className="px-6 py-3">Date & Time</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500">
                      No appointments yet.
                    </td>
                  </tr>
                ) : (
                  recent.map((appt) => (
                    <tr key={appt._id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">{appt.patientId?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{appt.patientId?.email || ''}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-slate-800">{appt.doctorId?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{appt.doctorId?.department || ''}</p>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-slate-800">{formatDate(appt.appointmentDate)}</p>
                        <p className="text-xs text-slate-500">{appt.appointmentTime}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={appt.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Status breakdown & departments */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900">Appointment Breakdown</h2>
            <div className="mt-4 space-y-3 text-sm">
              {[
                { label: 'Approved', value: stats.approvedAppointments ?? 0, color: 'bg-sky-500' },
                { label: 'Pending', value: stats.pendingAppointments ?? 0, color: 'bg-amber-500' },
                { label: 'Completed', value: stats.completedAppointments ?? 0, color: 'bg-emerald-500' },
                { label: 'Rejected', value: stats.rejectedAppointments ?? 0, color: 'bg-rose-500' },
                { label: 'Cancelled', value: stats.cancelledAppointments ?? 0, color: 'bg-slate-400' },
              ].map((item) => {
                const pct = stats.totalAppointments
                  ? Math.round((item.value / stats.totalAppointments) * 100)
                  : 0;
                return (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-600">{item.label}</span>
                      <span className="text-slate-900">
                        {item.value} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900">Active Doctors by Dept.</h2>
            <div className="mt-4 space-y-2.5">
              {deptStats.length === 0 ? (
                <p className="text-xs text-slate-500">No active departments.</p>
              ) : (
                deptStats.map((d) => (
                  <div key={d.department} className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm">
                    <span className="font-medium text-slate-700">{d.department}</span>
                    <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                      {d.count}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
