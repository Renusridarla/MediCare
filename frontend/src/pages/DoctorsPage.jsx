import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Clock, GraduationCap, Calendar, Award } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import api from '../api/axios';
import { formatCurrency, getInitials } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

const DoctorsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState(searchParams.get('department') || 'all');
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    const loadDoctors = async () => {
      setLoading(true);
      try {
        const params = {};
        if (department && department !== 'all') params.department = department;
        if (search.trim()) params.search = search.trim();
        const { data } = await api.get('/doctors', { params });
        setDoctors(data.doctors || []);
        setDepartments(data.departments || []);
      } catch {
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadDoctors, 200);
    return () => clearTimeout(timer);
  }, [department, search]);

  const handleDeptChange = (value) => {
    setDepartment(value);
    if (value === 'all') {
      searchParams.delete('department');
    } else {
      searchParams.set('department', value);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Find a Doctor</h1>
          <p className="mt-2 text-sm text-slate-600">
            Browse verified specialists, view consultation fees & availability, and book your appointment.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by doctor name, specialization, or department..."
                className="input-field pl-9"
              />
            </div>
            <select
              value={department}
              onChange={(e) => handleDeptChange(e.target.value)}
              className="input-field sm:w-56"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <LoadingSpinner label="Loading doctors..." />
        ) : doctors.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-base font-semibold text-slate-800">No doctors matched your search.</p>
            <p className="mt-1 text-sm text-slate-500">Try clearing the filter or searching a different specialty.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc) => (
              <div key={doc._id} className="card flex flex-col p-6 transition hover:border-teal-200 hover:shadow-md">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-base font-bold text-white shadow-sm">
                    {getInitials(doc.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                      {doc.department}
                    </span>
                    <h2 className="mt-1 truncate text-base font-bold text-slate-900">{doc.name}</h2>
                    <p className="truncate text-xs text-slate-500">{doc.specialization}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-slate-400" />
                    <span>{doc.qualifications}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-slate-400" />
                    <span>{doc.experienceYears} years experience</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>
                      {doc.availability?.startTime} – {doc.availability?.endTime}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Consultation Fee</p>
                    <p className="text-lg font-bold text-slate-900">{formatCurrency(doc.consultationFee)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDoctor(doc)}
                      className="btn-secondary px-3 py-2 text-xs"
                    >
                      Profile
                    </button>
                    {(!user || user.role === 'patient') && (
                      <Link
                        to={`/patient/book?doctorId=${doc._id}`}
                        className="btn-primary px-3.5 py-2 text-xs"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        Book
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Doctor Profile Modal */}
      <Modal
        isOpen={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
        title={selectedDoctor?.name || ''}
        subtitle={selectedDoctor ? `${selectedDoctor.department} • ${selectedDoctor.specialization}` : ''}
      >
        {selectedDoctor && (
          <div className="space-y-5">
            <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Qualifications</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">{selectedDoctor.qualifications}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Experience</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">{selectedDoctor.experienceYears} years</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Consultation Fee</p>
                <p className="mt-0.5 text-sm font-semibold text-teal-700">
                  {formatCurrency(selectedDoctor.consultationFee)}
                </p>
              </div>
            </div>

            {selectedDoctor.bio && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">About</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{selectedDoctor.bio}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Available Days</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {(selectedDoctor.availability?.days || []).map((day) => (
                  <span
                    key={day}
                    className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-200"
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Typical Time Slots</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {(selectedDoctor.availability?.timeSlots || []).map((slot) => (
                  <span key={slot} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {slot}
                  </span>
                ))}
              </div>
            </div>

            {(!user || user.role === 'patient') && (
              <div className="flex justify-end border-t border-slate-200 pt-4">
                <Link to={`/patient/book?doctorId=${selectedDoctor._id}`} className="btn-primary">
                  <Calendar className="h-4 w-4" />
                  Book Appointment with {selectedDoctor.name}
                </Link>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DoctorsPage;
