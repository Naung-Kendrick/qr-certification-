import Link from "next/link";
import { UserCog } from "lucide-react";

interface SiteHeaderProps {
  active?: "lookup" | "verify" | "admin";
}

export function SiteHeader({ active = "lookup" }: SiteHeaderProps) {
  // Public QR verification page (/verify/[code]): full-width dark midnight-navy & gold official header
  if (active === "verify") {
    return (
      <header className="no-print border-b-2 border-[#D4AF37]/80 bg-gradient-to-r from-[#021024] via-[#052659] to-[#021024] text-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-3 px-4 py-3.5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/iLovePDF2-bg-removed.png"
            alt="Ta’ang Land Immigration Department emblem"
            className="h-10 w-auto shrink-0 object-contain drop-shadow-xs sm:h-11"
          />
          <div className="min-w-0 leading-tight">
            <div className="font-heading text-sm font-bold tracking-wide text-white uppercase sm:text-base">
              Ta’ang Land Immigration Department
            </div>
            <div className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#D4AF37] uppercase sm:text-[11px]">
              Official Credential Registry
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="no-print border-b-2 border-[#D4AF37]/80 bg-gradient-to-r from-[#021024] via-[#052659] to-[#021024] text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3 rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/iLovePDF2-bg-removed.png"
            alt="Ta’ang Land Immigration Department emblem"
            className="h-10 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-heading text-sm font-bold tracking-wide text-white uppercase sm:text-[15px]">
              Ta’ang Land Immigration Department
            </div>
            <div className="truncate text-[10px] font-semibold tracking-[0.18em] text-[#D4AF37] uppercase">
              Official Credential Registry
            </div>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex shrink-0 items-center gap-2"
        >
          <Link
            href="/admin"
            className={`btn-press inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-heading text-xs font-semibold whitespace-nowrap ${
              active === "admin"
                ? "border-[#D4AF37] bg-[#D4AF37] text-[#021024]"
                : "border-[#D4AF37]/60 bg-[#0E1627]/70 text-white hover:border-[#D4AF37] hover:bg-[#0E1627]"
            }`}
          >
            <UserCog className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>Admin Portal</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
