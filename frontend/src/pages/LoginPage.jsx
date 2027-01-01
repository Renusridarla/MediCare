import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Stethoscope, Mail, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/formatters';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@medicare.com', password: 'Password123!', badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  { role: 'Doctor', email: 'ananya.sharma@medicare.com', password: 'Password123!', badge: 'bg-teal-50 text-teal-700 ring-teal-200' },
  { role: 'Patient', email: 'aarav.patel@example.com', password: 'Password123!', badge: 'bg-sky-50 text-sky-700 ring-sky-200' },
];

const LoginPage = () => {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from?.pathname || getDashboardPath(user.role);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setForm({ email: acc.email, password: acc.password });
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-teal-50 via-slate-50 to-white px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <Stethoscope className="h-5 w-5" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900">MediCare</span>
        </Link>

        <div className="card p-7 shadow-lg shadow-slate-200/50">
          <h1 className="text-xl font-bold text-slate-900">Sign in to your account</h1>
          <p className="mt-1 text-sm text-slate-500">Access your admin, doctor, or patient portal.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label-text">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field pl-9"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label-text">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-9"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            New patient?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800">
              Create an account
            </Link>
          </p>
        </div>

        {/* Quick demo credentials */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick Demo Accounts (Seed Data)
          </p>
          <div className="mt-3 space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => fillDemo(acc)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left text-xs transition hover:border-teal-300 hover:bg-teal-50/40"
              >
                <span className="font-medium text-slate-700">{acc.email}</span>
                <span className={`rounded-full px-2 py-0.5 font-semibold ring-1 ring-inset ${acc.badge}`}>
                  {acc.role}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-400">Password for all seeded demo accounts: Password123!</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
