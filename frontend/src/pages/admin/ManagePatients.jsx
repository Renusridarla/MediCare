import React, { useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import api from '../../api/axios';
import { calculateAge, formatDate, getErrorMessage, getInitials } from '../../utils/formatters';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [record, setRecord] = useState(null);
  const [recordLoading, setRecordLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/patients', { params: search.trim() ? { search: search.trim() } : {} });
        setPatients(data.patients || []);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load patients.'));
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [search]);

  const viewRecord = async (patientId) => {
    setRecordLoading(true);
    setRecord({ patient: null, appointments: [], consultations: [] });
    try {
      const { data } = await api.get(`/patients/${patientId}`);
      setRecord(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setRecord(null);
    } finally {
      setRecordLoading(false);
    }
  };

  return (
    <Layout title="Manage Patients" subtitle="View registered patients and their medical appointment records">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient name, email, or phone..."
            className="input-field pl-9"
          />
        </div>
        <p className="text-sm text-slate-500">
          Total: <span className="font-semibold text-slate-800">{patients.length}</span> patients
        </p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading patients..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Patient</th>
                  <th className="px-6 py-3">Phone</th>
                  <th className="px-6 py-3">Age / DOB</th>
                  <th className="px-6 py-3">Gender</th>
                  <th className="px-6 py-3">Blood Group</th>
                  <th className="px-6 py-3 text-right">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                      No patients found.
                    </td>
                  </tr>
                ) : (
                  patients.map((p) => (
                    <tr key={p._id} className="transition hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-700 text-xs font-bold text-white">
                            {getInitials(p.name)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">{p.phone || '—'}</td>
                      <td className="px-6 py-3.5">
                        <p className="text-slate-800">{calculateAge(p.dateOfBirth)}</p>
                        <p className="text-xs text-slate-500">{formatDate(p.dateOfBirth)}</p>
                      </td>
                      <td className="px-6 py-3.5 capitalize text-slate-600">
                        {(p.gender || '—').replace(/_/g, ' ')}
                      </td>
                      <td className="px-6 py-3.5">
                        {p.bloodGroup ? (
                          <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700">
                            {p.bloodGroup}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => viewRecord(p._id)}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Patient Record Modal */}
      <Modal
        isOpen={Boolean(record)}
        onClose={() => setRecord(null)}
        title={record?.patient?.name || 'Patient Record'}
        subtitle={record?.patient?.email || ''}
        size="xl"
      >
        {recordLoading ? (
          <LoadingSpinner label="Loading patient history..." />
        ) : (
          record?.patient && (
            <div className="space-y-6">
              <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="font-medium text-slate-900">{record.patient.phone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Date of Birth</p>
                  <p className="font-medium text-slate-900">
                    {formatDate(record.patient.dateOfBirth)} ({calculateAge(record.patient.dateOfBirth)})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Blood Group / Gender</p>
                  <p className="font-medium capitalize text-slate-900">
                    {record.patient.bloodGroup || '—'} • {(record.patient.gender || '—').replace(/_/g, ' ')}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">Address</p>
                  <p className="font-medium text-slate-900">{record.patient.address || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Emergency Contact</p>
                  <p className="font-medium text-slate-900">{record.patient.emergencyContact || '—'}</p>
                </div>
                {record.patient.medicalHistory && (
                  <div className="sm:col-span-3">
                    <p className="text-xs text-slate-500">Medical History</p>
                    <p className="font-medium text-slate-900">{record.patient.medicalHistory}</p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Appointment History ({record.appointments?.length || 0})
                </h3>
                <div className="mt-3 space-y-2">
                  {(record.appointments || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No appointments recorded.</p>
                  ) : (
                    record.appointments.map((a) => (
                      <div key={a._id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {a.doctorId?.name} ({a.doctorId?.department})
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDate(a.appointmentDate)} at {a.appointmentTime} • {a.reason}
                          </p>
                        </div>
                        <StatusBadge status={a.status} />
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Consultations ({record.consultations?.length || 0})
                </h3>
                <div className="mt-3 space-y-3">
                  {(record.consultations || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No consultation notes yet.</p>
                  ) : (
                    record.consultations.map((c) => (
                      <div key={c._id} className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 text-sm">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-slate-900">{c.diagnosis}</p>
                          <span className="text-xs text-slate-500">{c.doctorId?.name}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{c.notes}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )
        )}
      </Modal>
    </Layout>
  );
};

export default ManagePatients;
