import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const appearance = variant === "primary"
    ? "border-border bg-coral text-foreground shadow-hard-teal hover:bg-yellow"
    : "border-border bg-surface text-foreground shadow-hard-purple hover:bg-yellow";

  return (
    <button
      className={`inline-flex min-h-12 w-full items-center justify-center rounded-xl border-2 px-5 py-3 font-extrabold transition-transform hover:-translate-x-1 hover:-translate-y-1 hover:shadow-none active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 ${appearance} ${className}`}
      {...props}
    />
  );
}
