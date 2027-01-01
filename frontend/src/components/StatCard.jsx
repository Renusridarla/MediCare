import React from 'react';

const TONE_MAP = {
  teal: 'bg-teal-50 text-teal-700',
  blue: 'bg-sky-50 text-sky-700',
  amber: 'bg-amber-50 text-amber-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  rose: 'bg-rose-50 text-rose-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  slate: 'bg-slate-100 text-slate-700',
};

const StatCard = ({ title, value, subtitle, icon: Icon, tone = 'teal' }) => (
  <div className="card p-5 transition hover:border-slate-300">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONE_MAP[tone] || TONE_MAP.teal}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  </div>
);

export default StatCard;
