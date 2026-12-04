import Link from "next/link";
import { Search, UserCog } from "lucide-react";

interface SiteHeaderProps {
  active?: "lookup" | "verify" | "admin";
}

export function SiteHeader({ active = "lookup" }: SiteHeaderProps) {
  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/iLovePDF2-bg-removed.png"
            alt="Ta’ang Land Immigration Department emblem"
            className="h-9 w-auto shrink-0 object-contain"
          />
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-[#0B1F3A]">
              Ta’ang Land Immigration Department
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              Official Credential Registry
            </div>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2">
          <Link
            href="/"
            className={`btn-press inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${
              active === "lookup"
                ? "bg-slate-100 text-[#0B1F3A]"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Verify Lookup</span>
          </Link>
          <Link
            href="/admin"
            className={`btn-press inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
              active === "admin"
                ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                : "border-slate-200 bg-white text-[#0B1F3A] hover:bg-slate-50"
            }`}
          >
            <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin Portal</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
