import React, { useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import api from '../../api/axios';
import { calculateAge, formatDate, getErrorMessage, getInitials } from '../../utils/formatters';

const DoctorPatients = () => {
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
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [search]);

  const openRecord = async (id) => {
    setRecordLoading(true);
    setRecord({ patient: null, appointments: [], consultations: [] });
    try {
      const { data } = await api.get(`/patients/${id}`);
      setRecord(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setRecord(null);
    } finally {
      setRecordLoading(false);
    }
  };

  return (
    <Layout title="My Patients" subtitle="Patients assigned to your clinic schedule and consultation history">
      <div className="mb-5 max-w-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assigned patients..."
            className="input-field pl-9"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading patients..." />
      ) : patients.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No assigned patients yet.</p>
          <p className="mt-1 text-xs text-slate-500">Patients appear here once they book an appointment with you.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {patients.map((p) => (
            <div key={p._id} className="card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-700 text-xs font-bold text-white">
                  {getInitials(p.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-slate-900">{p.name}</h3>
                  <p className="truncate text-xs text-slate-500">{p.email}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                <div>
                  <p className="text-slate-500">Age</p>
                  <p className="font-semibold text-slate-800">{calculateAge(p.dateOfBirth)}</p>
                </div>
                <div>
                  <p className="text-slate-500">Blood Group</p>
                  <p className="font-semibold text-slate-800">{p.bloodGroup || '—'}</p>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={() => openRecord(p._id)} className="btn-secondary px-3 py-1.5 text-xs">
                  <Eye className="h-3.5 w-3.5" />
                  View Record
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(record)}
        onClose={() => setRecord(null)}
        title={record?.patient?.name || 'Patient Record'}
        subtitle={record?.patient?.phone || record?.patient?.email || ''}
        size="xl"
      >
        {recordLoading ? (
          <LoadingSpinner label="Loading record..." />
        ) : (
          record?.patient && (
            <div className="space-y-5">
              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-slate-500">DOB / Age</p>
                  <p className="font-semibold text-slate-900">
                    {formatDate(record.patient.dateOfBirth)} ({calculateAge(record.patient.dateOfBirth)})
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Gender</p>
                  <p className="font-semibold capitalize text-slate-900">
                    {(record.patient.gender || '—').replace(/_/g, ' ')}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Blood Group</p>
                  <p className="font-semibold text-slate-900">{record.patient.bloodGroup || '—'}</p>
                </div>
                {record.patient.medicalHistory && (
                  <div className="sm:col-span-3">
                    <p className="text-slate-500">Medical History</p>
                    <p className="font-medium text-slate-900">{record.patient.medicalHistory}</p>
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900">Appointments</h4>
                <div className="mt-2 space-y-2">
                  {(record.appointments || []).map((a) => (
                    <div key={a._id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {formatDate(a.appointmentDate)} at {a.appointmentTime}
                        </p>
                        <p className="text-slate-500">{a.reason}</p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900">Consultation Notes</h4>
                <div className="mt-2 space-y-2">
                  {(record.consultations || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No consultation records yet.</p>
                  ) : (
                    record.consultations.map((c) => (
                      <div key={c._id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs">
                        <p className="font-bold text-slate-900">{c.diagnosis}</p>
                        <p className="mt-1 text-slate-600">{c.notes}</p>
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

export default DoctorPatients;
