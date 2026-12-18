import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  shadow?: "coral" | "purple" | "teal" | "yellow";
};

const shadowClasses = {
  coral: "shadow-hard-coral",
  purple: "shadow-hard-purple",
  teal: "shadow-hard-teal",
  yellow: "shadow-hard-yellow",
};

export function Card({ className = "", shadow = "teal", ...props }: CardProps) {
  return (
    <div
      className={`rounded-card border-2 border-border bg-surface ${shadowClasses[shadow]} ${className}`}
      {...props}
    />
  );
}
