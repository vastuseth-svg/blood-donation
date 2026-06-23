import React from "react";

// Input Component
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }>(
  ({ className = "", label, error, id, ...props }, ref) => {
    const inputId = id || `in-${Math.random().toString(36).slice(2, 9)}`;
    return (
      <div className="w-full text-left">
        {label && <label htmlFor={inputId} className="block text-sm font-semibold text-foreground mb-2">{label}</label>}
        <input
          ref={ref}
          id={inputId}
          className={`w-full rounded-lg border p-3 text-base transition focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 ${
            error ? "border-error bg-error/5 text-error focus:ring-error/12 focus:border-error" : "border-border-custom bg-white text-foreground"
          } ${className}`}
          {...props}
        />
        {error && <p className="text-error text-xs mt-1.5 font-semibold">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

// Select Component
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }>(
  ({ children, className = "", label, error, id, ...props }, ref) => {
    const selectId = id || `sel-${Math.random().toString(36).slice(2, 9)}`;
    return (
      <div className="w-full text-left">
        {label && <label htmlFor={selectId} className="block text-sm font-semibold text-foreground mb-2">{label}</label>}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={`w-full rounded-lg border pl-3 pr-10 py-3 text-base transition appearance-none focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 ${
              error ? "border-error bg-error/5 text-error focus:ring-error/12 focus:border-error" : "border-border-custom bg-white text-foreground"
            } ${className}`}
            {...props}
          >
            {children}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-custom">
            ▼
          </div>
        </div>
        {error && <p className="text-error text-xs mt-1.5 font-semibold">{error}</p>}
      </div>
    );
  }
);
Select.displayName = "Select";

// Checkbox Component
export const Checkbox = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }>(
  ({ className = "", label, error, id, ...props }, ref) => {
    const checkId = id || `chk-${Math.random().toString(36).slice(2, 9)}`;
    return (
      <div className="text-left">
        <label htmlFor={checkId} className="inline-flex items-start gap-3 cursor-pointer">
          <input
            ref={ref}
            type="checkbox"
            id={checkId}
            className={`mt-1 h-4 w-4 rounded border-border-custom text-blue-600 focus:ring-blue-600 focus:ring-offset-2 ${className}`}
            {...props}
          />
          <span className="text-sm font-semibold text-foreground">{label}</span>
        </label>
        {error && <p className="text-error text-xs mt-1 font-semibold ml-7">{error}</p>}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";
