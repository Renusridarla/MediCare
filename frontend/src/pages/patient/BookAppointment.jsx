import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarDays, Clock, Stethoscope, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/axios';
import { formatCurrency, getTodayISO, getInitials, getErrorMessage } from '../../utils/formatters';

const BookAppointment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState(searchParams.get('doctorId') || '');
  const [appointmentDate, setAppointmentDate] = useState(getTodayISO());
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/doctors')
      .then((res) => {
        const list = res.data.doctors || [];
        setDoctors(list);
        if (!doctorId && list.length > 0) {
          setDoctorId(list[0]._id);
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoadingDoctors(false));
  }, []);

  useEffect(() => {
    if (!doctorId || !appointmentDate) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    setAppointmentTime('');
    api
      .get('/appointments/availability', { params: { doctorId, date: appointmentDate } })
      .then((res) => setSlots(res.data.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [doctorId, appointmentDate]);

  const selectedDoctor = doctors.find((d) => d._id === doctorId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!appointmentTime) {
      return toast.error('Please select an available time slot.');
    }
    setSubmitting(true);
    try {
      await api.post('/appointments', {
        doctorId,
        appointmentDate,
        appointmentTime,
        reason: reason.trim(),
      });
      toast.success('Appointment booked! Waiting for doctor approval.');
      navigate('/patient/appointments');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not book appointment.'));
      // Refresh slots in case someone else booked it
      if (err?.response?.status === 409) {
        const { data } = await api.get('/appointments/availability', {
          params: { doctorId, date: appointmentDate },
        });
        setSlots(data.slots || []);
        setAppointmentTime('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctors) {
    return (
      <Layout title="Book Appointment" subtitle="Select a doctor, date, and available time slot">
        <LoadingSpinner label="Loading available doctors..." />
      </Layout>
    );
  }

  return (
    <Layout title="Book Appointment" subtitle="Choose your doctor and preferred available slot">
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-6 p-6 lg:col-span-2">
          <div>
            <label htmlFor="doctor" className="label-text">
              1. Select Doctor *
            </label>
            <select
              id="doctor"
              required
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="input-field"
            >
              <option value="" disabled>
                Choose a specialist
              </option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} — {d.department} ({formatCurrency(d.consultationFee)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="date" className="label-text">
              2. Select Date *
            </label>
            <div className="relative max-w-xs">
              <CalendarDays className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="date"
                type="date"
                required
                min={getTodayISO()}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="input-field pl-9"
              />
            </div>
          </div>

          <div>
            <label className="label-text">3. Select Available Time Slot *</label>
            {loadingSlots ? (
              <p className="py-4 text-xs text-slate-500">Checking live availability...</p>
            ) : slots.length === 0 ? (
              <p className="py-4 text-xs text-slate-500">Select a doctor and date to view time slots.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {slots.map(({ time, available }) => {
                  const selected = appointmentTime === time;
                  return (
                    <button
                      key={time}
                      type="button"
                      disabled={!available}
                      onClick={() => setAppointmentTime(time)}
                      className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2.5 text-xs font-semibold transition ${
                        !available
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                          : selected
                            ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-teal-500 hover:bg-teal-50/50'
                      }`}
                    >
                      <span>{time}</span>
                      {!available && <span className="text-[10px] font-normal no-underline">Booked</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="reason" className="label-text">
              4. Reason for Visit *
            </label>
            <textarea
              id="reason"
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-field"
              placeholder="Briefly describe your symptoms or reason for consultation..."
            />
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-4">
            <button type="submit" disabled={submitting || !doctorId} className="btn-primary px-6 py-2.5">
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>

        {/* Booking summary card */}
        <div className="space-y-4">
          {selectedDoctor && (
            <div className="card p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Booking Summary</h2>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                  {getInitials(selectedDoctor.name)}
                </div>
                <div>
                  <p className="font-bold text-slate-900">{selectedDoctor.name}</p>
                  <p className="text-xs font-medium text-teal-700">{selectedDoctor.department}</p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Stethoscope className="h-4 w-4" /> Specialty
                  </span>
                  <span className="font-medium text-slate-800">{selectedDoctor.specialization}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <CalendarDays className="h-4 w-4" /> Date
                  </span>
                  <span className="font-medium text-slate-800">{appointmentDate || '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Clock className="h-4 w-4" /> Time Slot
                  </span>
                  <span className="font-semibold text-teal-700">{appointmentTime || 'Not selected'}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="font-medium text-slate-700">Consultation Fee</span>
                  <span className="text-lg font-bold text-slate-900">
                    {formatCurrency(selectedDoctor.consultationFee)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-900">
            <p className="font-semibold">Slot Protection Enabled</p>
            <p className="mt-1 text-teal-800">
              Booked slots are automatically locked to prevent double-booking. You can cancel pending or approved
              appointments anytime from My Appointments.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BookAppointment;
