import React from "react";

export default function Alert({
  children,
  className = "",
  variant = "info",
  title,
  onClose,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variant?: "success" | "warning" | "error" | "info"; title?: string; onClose?: () => void }) {
  const styles = {
    success: "bg-success/10 border-success/20 text-success dark:text-success/90",
    warning: "bg-warning/10 border-warning/20 text-warning dark:text-warning/90",
    error: "bg-error/10 border-error/20 text-error dark:text-error/90",
    info: "bg-info/10 border-info/20 text-info dark:text-info/90"
  };
  return (
    <div 
      role={variant === "error" || variant === "warning" ? "alert" : "status"} 
      className={`flex items-start justify-between gap-3 p-4 border rounded-2xl ${styles[variant]} ${className}`} 
      {...props}
    >
      <div className="flex-1 min-w-0">
        {title && <h4 className="font-extrabold text-sm mb-1">{title}</h4>}
        <div className="text-xs font-medium leading-relaxed">{children}</div>
      </div>
      {onClose && (
        <button onClick={onClose} className="p-0.5 rounded hover:bg-foreground/10 text-xs font-bold" aria-label="Close">
          ✕
        </button>
      )}
    </div>
  );
}
