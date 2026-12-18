import type { HTMLAttributes } from "react";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "coral" | "purple" | "teal" | "yellow";
};

const toneClasses = {
  coral: "bg-coral text-foreground",
  purple: "bg-purple text-foreground",
  teal: "bg-teal text-foreground",
  yellow: "bg-yellow text-foreground",
};

export function Badge({ className = "", tone = "coral", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex rotate-[-1deg] items-center rounded-md border-2 border-border px-2.5 py-1 text-xs font-extrabold ${toneClasses[tone]} ${className}`}
      {...props}
    />
  );
}
