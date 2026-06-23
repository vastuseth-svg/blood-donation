import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "featured" | "interactive";
}

export default function Card({
  children,
  className = "",
  variant = "default",
  ...props
}: CardProps) {
  const baseStyle = "bg-card text-foreground border rounded-xl p-4 transition-all duration-150 ease-out";
  
  const variantStyles = {
    default: "border-border-custom shadow-none",
    featured: "border-border-custom border-l-2 border-l-primary shadow-none",
    interactive: "border-border-custom hover:shadow-[0_2px_8px_rgba(15,23,42,0.06)] hover:border-primary/30"
  };

  return (
    <div 
      className={`${baseStyle} ${variantStyles[variant]} ${className}`} 
      {...props}
    >
      {children}
    </div>
  );
}
