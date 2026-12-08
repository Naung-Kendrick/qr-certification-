"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-press no-print inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37] bg-[#D4AF37] px-3.5 py-1.5 font-heading text-xs font-bold text-[#021024] shadow-2xs hover:bg-[#E2C256]"
    >
      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
      Print Certificate
    </button>
  );
}
