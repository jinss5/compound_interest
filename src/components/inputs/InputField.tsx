'use client';

import { type InputHTMLAttributes } from 'react';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  prefix?: string;
  suffix?: string;
  hint?: string;
}

export function InputField({
  label,
  id,
  error,
  prefix,
  suffix,
  hint,
  className = '',
  ...props
}: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-900 dark:text-gray-100">
        {label}
      </label>
      {hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-sm text-gray-500 dark:text-gray-400 pointer-events-none select-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          aria-invalid={!!error}
          className={[
            'w-full border rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100',
            'focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-gray-400 focus:border-black dark:focus:border-gray-400',
            'disabled:bg-gray-50 dark:disabled:bg-gray-700 disabled:text-gray-400',
            error ? 'border-red-600' : 'border-gray-300 dark:border-gray-600',
            prefix ? 'pl-7' : '',
            suffix ? 'pr-10' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />
        {suffix && (
          <span className="absolute right-3 text-sm text-gray-500 dark:text-gray-400 pointer-events-none select-none">
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
