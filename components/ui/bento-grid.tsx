import type { HTMLAttributes } from "react";

export function BentoGrid({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${className}`} {...props} />
  );
}
