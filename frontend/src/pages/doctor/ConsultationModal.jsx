import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import api from '../../api/axios';
import { calculateAge, formatDate, getErrorMessage } from '../../utils/formatters';

const EMPTY_MED = { medicine: '', dosage: '', frequency: '', duration: '', instructions: '' };

const ConsultationModal = ({ isOpen, onClose, appointment, onSaved }) => {
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [vitals, setVitals] = useState({ bloodPressure: '', temperature: '', pulse: '', weight: '' });
  const [prescription, setPrescription] = useState([{ ...EMPTY_MED }]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!appointment) return;
    const existing = appointment.consultation;
    if (existing) {
      setNotes(existing.notes || '');
      setDiagnosis(existing.diagnosis || '');
      setFollowUpDate(existing.followUpDate || '');
      setVitals({
        bloodPressure: existing.vitals?.bloodPressure || '',
        temperature: existing.vitals?.temperature || '',
        pulse: existing.vitals?.pulse || '',
        weight: existing.vitals?.weight || '',
      });
      setPrescription(
        existing.prescription?.length ? existing.prescription.map((m) => ({ ...m })) : [{ ...EMPTY_MED }]
      );
    } else {
      setNotes('');
      setDiagnosis('');
      setFollowUpDate('');
      setVitals({ bloodPressure: '', temperature: '', pulse: '', weight: '' });
      setPrescription([{ ...EMPTY_MED }]);
    }
  }, [appointment]);

  const updateMed = (index, field, value) => {
    setPrescription((prev) => prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row)));
  };

  const addMedRow = () => setPrescription((prev) => [...prev, { ...EMPTY_MED }]);
  const removeMedRow = (index) => setPrescription((prev) => prev.filter((_, idx) => idx !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/consultations', {
        appointmentId: appointment._id,
        notes: notes.trim(),
        diagnosis: diagnosis.trim(),
        followUpDate,
        vitals,
        prescription: prescription.filter((m) => m.medicine.trim()),
      });
      toast.success(data.message);
      onSaved();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save consultation.'));
    } finally {
      setSaving(false);
    }
  };

  if (!appointment) return null;

  const patient = appointment.patientId || {};

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={appointment.consultation ? 'Update Consultation Record' : 'Record Consultation'}
      subtitle={`${patient.name || 'Patient'} • ${formatDate(appointment.appointmentDate)} at ${appointment.appointmentTime}`}
      size="xl"
    >
      <div className="mb-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
        <div>
          <p className="text-slate-500">Age / Gender</p>
          <p className="mt-0.5 font-semibold capitalize text-slate-900">
            {calculateAge(patient.dateOfBirth)} • {(patient.gender || '—').replace(/_/g, ' ')}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Blood Group</p>
          <p className="mt-0.5 font-semibold text-slate-900">{patient.bloodGroup || '—'}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-slate-500">Reason for Visit</p>
          <p className="mt-0.5 font-semibold text-slate-900">{appointment.reason}</p>
        </div>
        {patient.medicalHistory && (
          <div className="sm:col-span-4">
            <p className="text-slate-500">Medical History</p>
            <p className="mt-0.5 font-medium text-slate-800">{patient.medicalHistory}</p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Vitals */}
        <div>
          <h3 className="mb-2 text-sm font-bold text-slate-900">Vitals (Optional)</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <input
              value={vitals.bloodPressure}
              onChange={(e) => setVitals({ ...vitals, bloodPressure: e.target.value })}
              placeholder="BP (e.g. 120/80)"
              className="input-field text-xs"
            />
            <input
              value={vitals.temperature}
              onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })}
              placeholder="Temp (e.g. 98.4°F)"
              className="input-field text-xs"
            />
            <input
              value={vitals.pulse}
              onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
              placeholder="Pulse (e.g. 74 bpm)"
              className="input-field text-xs"
            />
            <input
              value={vitals.weight}
              onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
              placeholder="Weight (e.g. 70 kg)"
              className="input-field text-xs"
            />
          </div>
        </div>

        {/* Diagnosis */}
        <div>
          <label className="label-text">Diagnosis *</label>
          <input
            required
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            className="input-field"
            placeholder="e.g. Viral Upper Respiratory Infection"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="label-text">Consultation Notes *</label>
          <textarea
            required
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input-field"
            placeholder="Symptoms observed, examination findings, advice given..."
          />
        </div>

        {/* Prescription (Demo only) */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Prescription Information</h3>
              <p className="inline-flex items-center gap-1 text-[11px] text-amber-700">
                <Info className="h-3 w-3" /> Demo only — not for actual clinical prescribing.
              </p>
            </div>
            <button type="button" onClick={addMedRow} className="btn-secondary px-3 py-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Medicine
            </button>
          </div>

          <div className="space-y-3">
            {prescription.map((row, idx) => (
              <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12">
                <input
                  value={row.medicine}
                  onChange={(e) => updateMed(idx, 'medicine', e.target.value)}
                  placeholder="Medicine name"
                  className="input-field text-xs sm:col-span-3"
                />
                <input
                  value={row.dosage}
                  onChange={(e) => updateMed(idx, 'dosage', e.target.value)}
                  placeholder="Dosage (500mg)"
                  className="input-field text-xs sm:col-span-2"
                />
                <input
                  value={row.frequency}
                  onChange={(e) => updateMed(idx, 'frequency', e.target.value)}
                  placeholder="Frequency (2x/day)"
                  className="input-field text-xs sm:col-span-2"
                />
                <input
                  value={row.duration}
                  onChange={(e) => updateMed(idx, 'duration', e.target.value)}
                  placeholder="Duration (5 days)"
                  className="input-field text-xs sm:col-span-2"
                />
                <input
                  value={row.instructions}
                  onChange={(e) => updateMed(idx, 'instructions', e.target.value)}
                  placeholder="Instructions"
                  className="input-field text-xs sm:col-span-2"
                />
                <div className="flex items-center justify-end sm:col-span-1">
                  {prescription.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedRow(idx)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Follow-up date */}
        <div className="max-w-xs">
          <label className="label-text">Follow-up Date (Optional)</label>
          <input
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Consultation & Mark Completed'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ConsultationModal;
