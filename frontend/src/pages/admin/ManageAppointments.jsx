import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/axios';
import { formatDate, formatCurrency, getErrorMessage } from '../../utils/formatters';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'completed', 'rejected', 'cancelled'];

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const { data } = await api.get('/appointments', { params });
      setAppointments(data.appointments || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const updateStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status });
      toast.success(data.message);
      loadAppointments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Layout title="Manage Appointments" subtitle="Oversee and update all clinic appointments">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
              statusFilter === st
                ? 'bg-teal-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading appointments..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Patient</th>
                  <th className="px-6 py-3">Doctor</th>
                  <th className="px-6 py-3">Schedule</th>
                  <th className="px-6 py-3">Reason</th>
                  <th className="px-6 py-3">Fee</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500">
                      No appointments found for this filter.
                    </td>
                  </tr>
                ) : (
                  appointments.map((a) => (
                    <tr key={a._id} className="transition hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">{a.patientId?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{a.patientId?.phone || a.patientId?.email}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-slate-800">{a.doctorId?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{a.doctorId?.department}</p>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-slate-800">{formatDate(a.appointmentDate)}</p>
                        <p className="text-xs text-slate-500">{a.appointmentTime}</p>
                      </td>
                      <td className="max-w-[200px] truncate px-6 py-3.5 text-slate-600" title={a.reason}>
                        {a.reason}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-slate-800">
                        {formatCurrency(a.doctorId?.consultationFee)}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <select
                          value={a.status}
                          onChange={(e) => updateStatus(a._id, e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="completed">Completed</option>
                          <option value="rejected">Rejected</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ManageAppointments;
