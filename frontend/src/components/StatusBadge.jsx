import React from 'react';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  approved: 'bg-sky-50 text-sky-700 ring-sky-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  cancelled: 'bg-slate-100 text-slate-600 ring-slate-200',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const DOT_STYLES = {
  pending: 'bg-amber-500',
  approved: 'bg-sky-500',
  completed: 'bg-emerald-500',
  rejected: 'bg-rose-500',
  cancelled: 'bg-slate-400',
  active: 'bg-emerald-500',
  inactive: 'bg-slate-400',
};

const StatusBadge = ({ status }) => {
  const key = (status || '').toLowerCase();
  const label = key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Unknown';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[key] || 'bg-slate-400'}`} />
      {label}
    </span>
  );
};

export default StatusBadge;
