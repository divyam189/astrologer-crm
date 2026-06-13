import React, { forwardRef } from 'react';

const Input = forwardRef(
  ({ label, error, className = '', ...props }, ref) => (
    <div className={className}>
      {label && <label className="label">{label}</label>}

      <input
        ref={ref}
        className={`input-field ${
          error ? 'border-red-500 focus:ring-red-500/50' : ''
        }`}
        {...props}
      />

      {error && (
        <p className="text-red-400 text-xs mt-1">
          {error}
        </p>
      )}
    </div>
  )
);

Input.displayName = 'Input';

export const Textarea = forwardRef(
  ({ label, error, className = '', ...props }, ref) => (
    <div className={className}>
      {label && <label className="label">{label}</label>}

      <textarea
        ref={ref}
        className={`input-field min-h-[100px] resize-y ${
          error ? 'border-red-500 focus:ring-red-500/50' : ''
        }`}
        {...props}
      />

      {error && (
        <p className="text-red-400 text-xs mt-1">
          {error}
        </p>
      )}
    </div>
  )
);

Textarea.displayName = 'Textarea';

export const Select = forwardRef(
  (
    {
      label,
      error,
      options = [],
      placeholder,
      className = '',
      ...props
    },
    ref
  ) => (
    <div className={className}>
      {label && <label className="label">{label}</label>}

      <select
        ref={ref}
        className={`input-field ${
          error ? 'border-red-500 focus:ring-red-500/50' : ''
        }`}
        {...props}
      >
        {placeholder && (
          <option value="">
            {placeholder}
          </option>
        )}

        {options.map((opt) => (
          <option
            key={opt.value || opt}
            value={opt.value || opt}
          >
            {opt.label || opt}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-red-400 text-xs mt-1">
          {error}
        </p>
      )}
    </div>
  )
);

Select.displayName = 'Select';

export default Input;