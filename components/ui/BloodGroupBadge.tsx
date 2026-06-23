import React from "react";

export default function BloodGroupBadge({
  bloodGroup,
  className = "",
  size = "md",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { bloodGroup: string; size?: "sm" | "md" | "lg" }) {
  const isONeg = bloodGroup === "O-";
  const sizes = {
    sm: "w-8 h-8 text-xs font-bold",
    md: "w-11 h-11 text-sm font-black",
    lg: "w-14 h-14 text-lg font-black"
  };
  return (
    <span 
      className={`inline-flex items-center justify-center rounded-full select-none shrink-0 font-sans border transition-all duration-300 ${sizes[size]} ${
        isONeg 
          ? "bg-primary text-white border-primary shadow-[0_0_8px_rgba(185,28,28,0.25)] animate-pulse" 
          : "bg-primary/10 text-primary border-primary/20 dark:bg-primary/20 dark:text-primary"
      } ${className}`}
      {...props}
    >
      {bloodGroup}
    </span>
  );
}
