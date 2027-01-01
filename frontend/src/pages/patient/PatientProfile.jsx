import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/formatters';

const PatientProfile = () => {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'prefer_not_to_say',
    bloodGroup: '',
    address: '',
    emergencyContact: '',
    medicalHistory: '',
  });

  useEffect(() => {
    api
      .get('/patients/me')
      .then(({ data }) => {
        const p = data.patient;
        setForm({
          name: p.name || '',
          email: p.email || '',
          phone: p.phone || '',
          dateOfBirth: p.dateOfBirth || '',
          gender: p.gender || 'prefer_not_to_say',
          bloodGroup: p.bloodGroup || '',
          address: p.address || '',
          emergencyContact: p.emergencyContact || '',
          medicalHistory: p.medicalHistory || '',
        });
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { email, ...payload } = form;
      await api.put('/patients/me', payload);
      await refreshUser();
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="My Profile" subtitle="Keep your contact and medical details up to date">
        <LoadingSpinner label="Loading profile..." />
      </Layout>
    );
  }

  return (
    <Layout title="My Profile" subtitle="Update your personal contact details and medical background">
      <div className="max-w-3xl">
        <form onSubmit={handleSubmit} className="card grid gap-5 p-6 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Email Address</label>
            <input disabled value={form.email} className="input-field" />
          </div>
          <div>
            <label className="label-text">Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
              placeholder="+91 98765 43210"
            />
          </div>
          <div>
            <label className="label-text">Date of Birth</label>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="input-field"
            >
              <option value="prefer_not_to_say">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label-text">Blood Group</label>
            <select
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              className="input-field"
            >
              <option value="">Not specified</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field"
              placeholder="Street, Area, City"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Emergency Contact</label>
            <input
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              className="input-field"
              placeholder="Name and phone number"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Medical History / Allergies</label>
            <textarea
              rows={3}
              value={form.medicalHistory}
              onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })}
              className="input-field"
              placeholder="Any known allergies, chronic conditions, or ongoing medications..."
            />
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-4 sm:col-span-2">
            <button type="submit" disabled={saving} className="btn-primary px-6">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default PatientProfile;
