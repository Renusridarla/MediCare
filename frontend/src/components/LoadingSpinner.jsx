import React from 'react';

const LoadingSpinner = ({ label = 'Loading...', size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'h-5 w-5 border-2' : size === 'lg' ? 'h-10 w-10 border-4' : 'h-7 w-7 border-[3px]';
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div
        className={`${sizeClass} animate-spin rounded-full border-teal-200 border-t-teal-700`}
        role="status"
        aria-label={label}
      />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
};

export default LoadingSpinner;
