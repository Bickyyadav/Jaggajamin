"use client";

import { useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/format";
import { EyeIcon, EyeOffIcon } from "@/components/icons/Icons";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={cn(
          "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-11 pl-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none",
          className
        )}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
      >
        {visible ? (
          <EyeOffIcon className="h-4.5 w-4.5" />
        ) : (
          <EyeIcon className="h-4.5 w-4.5" />
        )}
      </button>
    </div>
  );
}
