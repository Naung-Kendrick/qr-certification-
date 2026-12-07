import Link from "next/link";
import { Search, UserCog } from "lucide-react";

interface SiteHeaderProps {
  active?: "lookup" | "verify" | "admin";
}

export function SiteHeader({ active = "lookup" }: SiteHeaderProps) {
  // On the public QR verification page (/verify/[code]), show a clean,
  // full-width official department header without Verify Lookup / Admin Portal buttons.
  if (active === "verify") {
    return (
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="h-1 w-full bg-gradient-to-r from-[#0B1F3A] via-[#C9A234] to-[#0B1F3A]" />
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-3 px-4 py-3.5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/iLovePDF2-bg-removed.png"
            alt="Ta’ang Land Immigration Department emblem"
            className="h-10 w-auto shrink-0 object-contain sm:h-11"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-sm font-bold tracking-tight text-[#0B1F3A] sm:text-base">
              Ta’ang Land Immigration Department
            </div>
            <div className="text-[11px] font-medium tracking-wide text-slate-500 sm:text-xs">
              Official Credential Registry
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-lg sm:gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/iLovePDF2-bg-removed.png"
            alt="Ta’ang Land Immigration Department emblem"
            className="h-9 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-bold tracking-tight text-[#0B1F3A]">
              Ta’ang Land Immigration Department
            </div>
            <div className="truncate text-[11px] font-medium text-slate-500">
              Official Credential Registry
            </div>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex shrink-0 items-center gap-2"
        >
          <Link
            href="/"
            className={`btn-press hidden items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap sm:inline-flex ${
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
            className={`btn-press inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap ${
              active === "admin"
                ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                : "border-slate-200 bg-white text-[#0B1F3A] hover:bg-slate-50"
            }`}
          >
            <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
