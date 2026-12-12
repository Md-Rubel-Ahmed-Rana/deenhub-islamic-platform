"use client";

import { AlertCircle } from "lucide-react";

type FormErrorMessageProps = {
  message?: string | null;
  className?: string;
};

export default function FormErrorMessage({
  message,
  className = "",
}: FormErrorMessageProps) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className={`mt-1 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 ${className}`}
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
