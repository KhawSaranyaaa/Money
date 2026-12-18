import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function Input({ className = "", id, label, ...props }: InputProps) {
  const inputId = id ?? props.name;

  return (
    <label className="flex flex-col gap-2 text-sm font-bold" htmlFor={inputId}>
      {label}
      <input
        id={inputId}
        className={`min-h-12 rounded-xl border-2 border-border bg-surface px-4 text-base text-foreground outline-none placeholder:text-muted focus:border-teal focus:ring-2 focus:ring-teal/30 ${className}`}
        {...props}
      />
    </label>
  );
}
