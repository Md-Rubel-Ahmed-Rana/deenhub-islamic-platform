"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

type CopyMusolliIdButtonProps = {
  musolliId: number | string;
  showPrefix?: boolean;
  className?: string;
};

export default function CopyMusolliIdButton({
  musolliId,
  showPrefix = true,
  className = "",
}: CopyMusolliIdButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const value = String(musolliId);

    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      handleShowCopiedOnToastForLargeDevices();
      setTimeout(() => setCopied(false), 1600);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleShowCopiedOnToastForLargeDevices = () => {
    if (window.innerWidth >= 600) {
      toast.success("কপি সম্পন্ন হয়েছে!", {
        description: `মুসল্লি আইডি ${musolliId} কপি হয়েছে।`,
        duration: 2600,
        closeButton: true,
      });
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-[11px] text-stone-500 dark:text-stone-400 ${className}`}
    >
      <span>{showPrefix ? `ID: ${musolliId}` : musolliId}</span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`মুসল্লি আইডি ${musolliId} কপি করুন`}
        title={copied ? "কপি হয়েছে!" : "আইডি কপি করুন"}
        className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1 py-0.5 text-stone-400 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-stone-400 dark:hover:bg-emerald-950 dark:hover:text-amber-300 print:hidden"
      >
        {copied ? (
          <>
            <Check className="h-3 w-5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-sans text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 block lg:hidden">
              কপি হয়েছে
            </span>
          </>
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </button>
    </span>
  );
}
