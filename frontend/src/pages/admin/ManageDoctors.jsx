import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Power, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import api from '../../api/axios';
import {
  formatCurrency,
  getInitials,
  getErrorMessage,
  DAYS_OF_WEEK,
  DEFAULT_TIME_SLOTS,
  DEPARTMENTS,
} from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  department: 'General Medicine',
  specialization: '',
  qualifications: 'MBBS',
  experienceYears: 0,
  consultationFee: 500,
  bio: '',
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  startTime: '09:00 AM',
  endTime: '05:00 PM',
  timeSlots: DEFAULT_TIME_SLOTS,
};

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/doctors', { params: { includeInactive: 'true' } });
      setDoctors(data.doctors || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch doctors.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setEditing(doc);
    setForm({
      name: doc.name,
      email: doc.email,
      password: '',
      phone: doc.phone || '',
      department: doc.department,
      specialization: doc.specialization,
      qualifications: doc.qualifications || 'MBBS',
      experienceYears: doc.experienceYears || 0,
      consultationFee: doc.consultationFee || 0,
      bio: doc.bio || '',
      days: doc.availability?.days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: doc.availability?.startTime || '09:00 AM',
      endTime: doc.availability?.endTime || '05:00 PM',
      timeSlots: doc.availability?.timeSlots?.length ? doc.availability.timeSlots : DEFAULT_TIME_SLOTS,
    });
    setModalOpen(true);
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department,
      specialization: form.specialization.trim(),
      qualifications: form.qualifications.trim(),
      experienceYears: Number(form.experienceYears) || 0,
      consultationFee: Number(form.consultationFee) || 0,
      bio: form.bio.trim(),
      availability: {
        days: form.days,
        startTime: form.startTime,
        endTime: form.endTime,
        timeSlots: form.timeSlots,
      },
    };
    if (!editing && form.password) payload.password = form.password;

    try {
      if (editing) {
        await api.put(`/doctors/${editing._id}`, payload);
        toast.success('Doctor updated successfully.');
      } else {
        await api.post('/doctors', payload);
        toast.success('Doctor added successfully.');
      }
      setModalOpen(false);
      loadDoctors();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save doctor.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (doc) => {
    try {
      const { data } = await api.patch(`/doctors/${doc._id}/status`, { isActive: !doc.isActive });
      toast.success(data.message);
      loadDoctors();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/doctors/${deleteTarget._id}?hard=true`);
      toast.success('Doctor permanently deleted.');
      setDeleteTarget(null);
      loadDoctors();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const filtered = doctors.filter((d) => {
    const q = search.toLowerCase();
    return (
      d.name.toLowerCase().includes(q) ||
      d.department.toLowerCase().includes(q) ||
      d.specialization.toLowerCase().includes(q) ||
      d.email.toLowerCase().includes(q)
    );
  });

  return (
    <Layout
      title="Manage Doctors"
      subtitle="Add, edit, deactivate, or remove clinic doctors"
      actions={
        <button type="button" onClick={openCreate} className="btn-primary text-xs sm:text-sm">
          <Plus className="h-4 w-4" />
          Add Doctor
        </button>
      }
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctors by name, department, or email..."
            className="input-field pl-9"
          />
        </div>
        <p className="text-sm text-slate-500">
          Showing <span className="font-semibold text-slate-800">{filtered.length}</span> doctors
        </p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading doctors..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Doctor</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Fee</th>
                  <th className="px-6 py-3">Experience</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                      No doctors found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((doc) => (
                    <tr key={doc._id} className="transition hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                            {getInitials(doc.name)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{doc.name}</p>
                            <p className="text-xs text-slate-500">{doc.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-slate-800">{doc.department}</p>
                        <p className="text-xs text-slate-500">{doc.specialization}</p>
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {formatCurrency(doc.consultationFee)}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">{doc.experienceYears} yrs</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={doc.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(doc)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-teal-700"
                            title="Edit doctor"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(doc)}
                            className={`rounded-lg p-2 transition ${
                              doc.isActive
                                ? 'text-slate-500 hover:bg-amber-50 hover:text-amber-700'
                                : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                            title={doc.isActive ? 'Deactivate doctor' : 'Activate doctor'}
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(doc)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                            title="Delete permanently"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Doctor Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Doctor Profile' : 'Add New Doctor'}
        subtitle={editing ? `Updating ${editing.name}` : 'Creates both a doctor profile and login account'}
      >
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="Dr. John Doe"
            />
          </div>
          <div>
            <label className="label-text">Email *</label>
            <input
              required
              type="email"
              disabled={Boolean(editing)}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
              placeholder="doctor@medicare.com"
            />
          </div>

          {!editing && (
            <div>
              <label className="label-text">Temporary Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field"
                placeholder="Defaults to Doctor@123"
                minLength={6}
              />
            </div>
          )}

          <div>
            <label className="label-text">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
              placeholder="+91 98765 43210"
            />
          </div>

          <div>
            <label className="label-text">Department *</label>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="input-field"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Specialization *</label>
            <input
              required
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              className="input-field"
              placeholder="e.g. Interventional Cardiologist"
            />
          </div>

          <div>
            <label className="label-text">Qualifications</label>
            <input
              value={form.qualifications}
              onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
              className="input-field"
              placeholder="MBBS, MD"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Experience (yrs)</label>
              <input
                type="number"
                min={0}
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Fee (₹) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="label-text">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const selected = form.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'bg-teal-700 text-white'
                        : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="label-text">Start Time</label>
            <input
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="input-field"
              placeholder="09:00 AM"
            />
          </div>

          <div>
            <label className="label-text">End Time</label>
            <input
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              className="input-field"
              placeholder="05:00 PM"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="label-text">Short Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="input-field"
              placeholder="Brief summary of clinical focus and experience..."
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 sm:col-span-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Doctor Permanently"
        message={`Are you sure you want to permanently remove ${deleteTarget?.name}? Consider deactivating instead to preserve historical appointment references.`}
        confirmText="Delete Permanently"
      />
    </Layout>
  );
};

export default ManageDoctors;
