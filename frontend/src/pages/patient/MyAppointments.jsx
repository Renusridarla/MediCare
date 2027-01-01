import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, FileText, XCircle, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
import api from '../../api/axios';
import { formatDate, formatCurrency, getErrorMessage } from '../../utils/formatters';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [viewConsultation, setViewConsultation] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.patch(`/appointments/${cancelTarget._id}/cancel`);
      toast.success('Appointment cancelled.');
      setCancelTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Layout
      title="My Appointments"
      subtitle="View appointment history, cancel bookings, and read consultation notes"
      actions={
        <Link to="/patient/book" className="btn-primary text-xs sm:text-sm">
          <PlusCircle className="h-4 w-4" />
          New Booking
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-base font-semibold text-slate-800">No appointments booked yet.</p>
          <p className="mt-1 text-sm text-slate-500">Find a specialist and book your first consultation.</p>
          <Link to="/patient/book" className="btn-primary mt-5">
            Book Appointment
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((a) => (
            <div key={a._id} className="card p-5 transition hover:border-slate-300">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-bold text-slate-900">{a.doctorId?.name || 'Doctor'}</h3>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="text-xs font-medium text-teal-700">
                    {a.doctorId?.department} • {a.doctorId?.specialization} •{' '}
                    {formatCurrency(a.doctorId?.consultationFee)}
                  </p>
                  <p className="text-sm text-slate-700">
                    <span className="font-medium text-slate-500">Reason:</span> {a.reason}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(a.appointmentDate)} at <span className="font-semibold text-slate-700">{a.appointmentTime}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {a.consultation && (
                    <button
                      type="button"
                      onClick={() => setViewConsultation(a)}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      <FileText className="h-3.5 w-3.5 text-teal-700" />
                      View Consultation
                    </button>
                  )}
                  {['pending', 'approved'].includes(a.status) && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(a)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Appointment"
        message={`Are you sure you want to cancel your appointment with ${cancelTarget?.doctorId?.name} on ${formatDate(cancelTarget?.appointmentDate)} at ${cancelTarget?.appointmentTime}?`}
        confirmText="Yes, Cancel"
      />

      {/* Consultation Summary Modal */}
      <Modal
        isOpen={Boolean(viewConsultation)}
        onClose={() => setViewConsultation(null)}
        title="Consultation Summary"
        subtitle={
          viewConsultation
            ? `${viewConsultation.doctorId?.name} • ${formatDate(viewConsultation.appointmentDate)}`
            : ''
        }
        size="lg"
      >
        {viewConsultation?.consultation && (
          <div className="space-y-5 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Diagnosis</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {viewConsultation.consultation.diagnosis}
              </p>
            </div>

            {viewConsultation.consultation.vitals &&
              Object.values(viewConsultation.consultation.vitals).some(Boolean) && (
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-slate-500">Blood Pressure</p>
                    <p className="font-semibold text-slate-900">
                      {viewConsultation.consultation.vitals.bloodPressure || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Temperature</p>
                    <p className="font-semibold text-slate-900">
                      {viewConsultation.consultation.vitals.temperature || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Pulse</p>
                    <p className="font-semibold text-slate-900">
                      {viewConsultation.consultation.vitals.pulse || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Weight</p>
                    <p className="font-semibold text-slate-900">
                      {viewConsultation.consultation.vitals.weight || '—'}
                    </p>
                  </div>
                </div>
              )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Doctor Notes</p>
              <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-700">
                {viewConsultation.consultation.notes}
              </p>
            </div>

            {viewConsultation.consultation.prescription?.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Prescription</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                    <Info className="h-3 w-3" /> Demo only
                  </span>
                </div>
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                  {viewConsultation.consultation.prescription.map((med, i) => (
                    <div key={i} className="p-3">
                      <p className="font-semibold text-slate-900">
                        {med.medicine}{' '}
                        {med.dosage && <span className="text-xs font-normal text-slate-500">({med.dosage})</span>}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {[med.frequency, med.duration, med.instructions].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewConsultation.consultation.followUpDate && (
              <div className="rounded-lg bg-teal-50 px-4 py-3 text-xs font-medium text-teal-900">
                Recommended Follow-up Date:{' '}
                <span className="font-bold">{formatDate(viewConsultation.consultation.followUpDate)}</span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default MyAppointments;
