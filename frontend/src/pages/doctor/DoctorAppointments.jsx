import React, { useEffect, useState, useCallback } from 'react';
import { Check, X, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConsultationModal from './ConsultationModal';
import api from '../../api/axios';
import { calculateAge, formatDate, getErrorMessage } from '../../utils/formatters';

const FILTERS = ['all', 'pending', 'approved', 'completed', 'rejected', 'cancelled'];

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeAppt, setActiveAppt] = useState(null);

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

  const handleStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status });
      toast.success(data.message);
      loadAppointments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Layout title="My Appointments" subtitle="Approve or reject requests and document patient consultations">
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((st) => (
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

      {loading ? (
        <LoadingSpinner label="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No appointments found.</p>
          <p className="mt-1 text-xs text-slate-500">Try selecting a different status filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((a) => (
            <div key={a._id} className="card p-5 transition hover:border-slate-300">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-bold text-slate-900">{a.patientId?.name || 'Patient'}</h3>
                    <StatusBadge status={a.status} />
                    {a.consultation && (
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-inset ring-teal-200">
                        Consultation Saved
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {calculateAge(a.patientId?.dateOfBirth)} •{' '}
                    <span className="capitalize">{(a.patientId?.gender || '—').replace(/_/g, ' ')}</span>
                    {a.patientId?.bloodGroup ? ` • Blood: ${a.patientId.bloodGroup}` : ''} •{' '}
                    {a.patientId?.phone || a.patientId?.email}
                  </p>
                  <p className="text-sm text-slate-700">
                    <span className="font-semibold">Reason:</span> {a.reason}
                  </p>
                  <p className="text-xs font-medium text-teal-700">
                    {formatDate(a.appointmentDate)} at {a.appointmentTime}
                  </p>
                  {a.consultation && (
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">Diagnosis:</span> {a.consultation.diagnosis}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {a.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStatus(a._id, 'approved')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatus(a._id, 'rejected')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  )}
                  {['pending', 'approved', 'completed'].includes(a.status) && (
                    <button
                      type="button"
                      onClick={() => setActiveAppt(a)}
                      className="btn-primary px-3.5 py-2 text-xs"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {a.consultation ? 'Edit Consultation' : 'Add Consultation'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConsultationModal
        isOpen={Boolean(activeAppt)}
        onClose={() => setActiveAppt(null)}
        appointment={activeAppt}
        onSaved={loadAppointments}
      />
    </Layout>
  );
};

export default DoctorAppointments;
