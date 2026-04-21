import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, suffix, type = 'text', className = '', ...props },
  ref
) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
            <Icon size={15} className="text-slate-500" />
          </div>
        )}
        <input
          ref={ref}
          type={type}
          className={`input-field ${Icon ? 'pl-10' : ''} ${suffix ? 'pr-10' : ''} ${error ? 'border-red-500/50 focus:border-red-500/50 focus:shadow-none' : ''}`}
          {...props}
        />
        {suffix && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none">
            <span className="text-sm text-slate-500">{suffix}</span>
          </div>
        )}
        {error && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none">
            <AlertCircle size={15} className="text-red-400" />
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-400 flex items-center gap-1">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-600">{hint}</p>}
    </div>
  );
});

export default Input;
