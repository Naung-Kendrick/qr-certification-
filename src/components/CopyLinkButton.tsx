"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { getPublicVerifyUrl } from "@/lib/publicUrl";

export function CopyLinkButton({ code, token }: { code: string; token?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const url = getPublicVerifyUrl(code, token);
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className="btn-press no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          Link Copied
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          Share Link
        </>
      )}
    </button>
  );
}
