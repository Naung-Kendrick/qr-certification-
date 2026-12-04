import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { getCertificateByCode } from "@/lib/storage";
import { QrCodeDisplay } from "@/components/QrCodeDisplay";
import { PrintButton } from "@/components/PrintButton";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { SiteHeader } from "@/components/SiteHeader";
import type { ApprovalStatus } from "@/lib/types";

const STATUS_META: Record<
  ApprovalStatus,
  {
    label: string;
    bannerBg: string;
    bannerBorder: string;
    badgeBg: string;
    badgeText: string;
    description: string;
  }
> = {
  approved: {
    label: "Verified & Approved",
    bannerBg: "bg-emerald-50",
    bannerBorder: "border-emerald-200",
    badgeBg: "bg-emerald-600",
    badgeText: "text-white",
    description:
      "Authentic institutional credential verified against the live department registry.",
  },
  pending: {
    label: "Pending Approval",
    bannerBg: "bg-amber-50",
    bannerBorder: "border-amber-200",
    badgeBg: "bg-amber-600",
    badgeText: "text-white",
    description:
      "This record is registered and awaiting final sign-off from the approving authority.",
  },
  revoked: {
    label: "Credential Revoked",
    bannerBg: "bg-rose-50",
    bannerBorder: "border-rose-200",
    badgeBg: "bg-rose-600",
    badgeText: "text-white",
    description:
      "This certificate has been revoked and is no longer valid for verification.",
  },
};

const COMPETENCE_ITEMS = [
  "Windows 11",
  "Microsoft Word 2021",
  "Microsoft Excel 2021",
  "Microsoft PowerPoint 2021",
  "Basic Theoretical Concepts of IT",
];

async function CertificateRecord({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  await connection();
  const { code } = await params;
  const decodedCode = decodeURIComponent(code);
  const cert = await getCertificateByCode(decodedCode);

  if (!cert) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-[#0B1F3A]">
          Certificate Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          No credential matching code{" "}
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
            {decodedCode}
          </span>{" "}
          exists in our verification registry. Check the code (e.g.{" "}
          <code className="font-mono text-xs">CERT-2026-001</code>) or search by
          student name.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="btn-press inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132E54]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Search Registry
          </Link>
        </div>
      </div>
    );
  }

  const meta = STATUS_META[cert.approvalStatus];

  return (
    <div className="space-y-5">
      {/* Verification Trust Bar */}
      <section
        aria-label="Verification status"
        className={`no-print flex flex-col gap-3 rounded-2xl border px-4 py-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between ${meta.bannerBg} ${meta.bannerBorder}`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${meta.badgeBg} ${meta.badgeText}`}
          >
            {cert.approvalStatus === "approved" && (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {cert.approvalStatus === "pending" && (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {cert.approvalStatus === "revoked" && (
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {meta.label}
          </span>
          <p className="text-xs font-medium text-slate-700 sm:text-sm">
            {meta.description}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <CopyLinkButton code={cert.code} />
          <PrintButton />
        </div>
      </section>

      {/* Certificate of Competence Surface */}
      <article className="print-certificate relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_45px_-16px_rgba(11,31,58,0.14)]">
        {/* Top-Left Layered Ribbon */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 220"
          className="pointer-events-none absolute top-0 left-0 h-28 w-36 sm:h-48 sm:w-60"
          fill="none"
        >
          <defs>
            <linearGradient id="tlBlue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0B2A5B" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <polygon points="0,0 245,0 0,195" fill="url(#tlBlue)" />
          <polygon points="0,0 175,0 0,140" fill="#0B2A5B" fillOpacity="0.45" />
          <line
            x1="245"
            y1="0"
            x2="0"
            y2="195"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeOpacity="0.85"
          />
        </svg>

        {/* Bottom-Right Layered Ribbon */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 220"
          className="pointer-events-none absolute right-0 bottom-0 h-28 w-36 sm:h-48 sm:w-60"
          fill="none"
        >
          <defs>
            <linearGradient id="brBlue" x1="1" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#0B2A5B" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <polygon points="260,220 15,220 260,25" fill="url(#brBlue)" />
          <polygon
            points="260,220 85,220 260,80"
            fill="#0B2A5B"
            fillOpacity="0.45"
          />
          <line
            x1="15"
            y1="220"
            x2="260"
            y2="25"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeOpacity="0.85"
          />
        </svg>

        {/* Subtle Guilloche Curves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 220"
          className="pointer-events-none absolute top-0 right-0 h-40 w-64 text-sky-600/15 sm:h-52 sm:w-96"
          fill="none"
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <path
              key={i}
              d={`M ${60 + i * 16} -10 Q ${175 + i * 10} ${95 + i * 6}, 430 ${135 + i * 10}`}
              stroke="currentColor"
              strokeWidth="1.2"
            />
          ))}
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 420 220"
          className="pointer-events-none absolute bottom-0 left-0 h-40 w-64 text-[#B45309]/15 sm:h-52 sm:w-96"
          fill="none"
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <path
              key={i}
              d={`M -10 ${85 + i * 10} Q ${160 - i * 8} ${125 + i * 6}, ${310 - i * 14} 230`}
              stroke="currentColor"
              strokeWidth="1.2"
            />
          ))}
        </svg>

        {/* Inner Double Hairline Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#CBD5E1]/75 sm:inset-4"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3.5 rounded-lg border border-[#D4AF37]/30 sm:inset-5"
        />

        {/* Certificate Content */}
        <div className="relative z-10 px-6 py-8 sm:px-14 sm:py-12">
          {/* Crest & Heading */}
          <div className="flex flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/iLovePDF2-bg-removed.png"
              alt="Ta’ang Land Immigration Department emblem"
              className="h-16 w-auto sm:h-24"
            />
            <div className="mt-2.5 text-[11px] font-semibold tracking-[0.2em] text-[#8A6D1B] uppercase">
              {cert.institution || "Ta’ang Land Immigration Department"}
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-medium tracking-[0.05em] text-[#0B1F3A] sm:text-5xl">
              Certificate of Competence
            </h1>
            <div className="mt-2.5 flex items-center gap-3">
              <span className="h-px w-8 bg-slate-300 sm:w-10" />
              <span className="text-xs font-medium tracking-[0.14em] text-slate-500 uppercase sm:text-sm">
                This is to certify that
              </span>
              <span className="h-px w-8 bg-slate-300 sm:w-10" />
            </div>
          </div>

          {/* Mobile-First Order: Photo + Name first on small phones; Right Column on md+ */}
          <div className="mt-6 grid items-start gap-7 md:mt-7 md:grid-cols-[1fr_210px] md:gap-8">
            {/* Student Portrait & QR (first on mobile for instant face check, right on desktop) */}
            <div className="order-first flex flex-col items-center gap-3.5 md:order-last">
              <div className="w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm sm:w-48">
                <div className="overflow-hidden rounded-lg bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cert.photoUrl || "/samples/student-1.svg"}
                    alt={`ID portrait of ${cert.studentName}`}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between px-1.5 py-1">
                  <span className="font-mono text-[11px] font-semibold text-slate-700">
                    {cert.studentId || cert.code}
                  </span>
                  {cert.approvalStatus === "approved" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="hidden rounded-xl bg-white/95 p-1.5 shadow-md ring-1 ring-slate-200/80 md:block print:block">
                <QrCodeDisplay code={cert.code} size={148} compact />
              </div>
            </div>

            {/* Center Narrative */}
            <div className="flex flex-col items-center text-center">
              <div className="w-full max-w-xl pb-2">
                <h2 className="font-display text-2xl font-bold tracking-wide text-[#0B4F9C] uppercase sm:text-4xl">
                  {cert.studentName}
                </h2>
                <div className="mx-auto mt-2.5 h-[2px] w-4/5 bg-gradient-to-r from-transparent via-sky-600 to-transparent" />
              </div>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                has satisfactorily completed a course in{" "}
                <strong className="font-semibold text-slate-950 uppercase">
                  {cert.program || "INFORMATION TECHNOLOGY"}
                </strong>{" "}
                organized and conducted by the{" "}
                <strong className="font-semibold text-slate-950">
                  {cert.institution || "Ta’ang Land Immigration Department"}
                </strong>
                , and has demonstrated competence in the practical use of the
                computer software and applications listed below:
              </p>

              <ul className="mt-5 grid w-full max-w-lg gap-2 rounded-xl border border-slate-200/80 bg-slate-50/75 px-5 py-4 text-left text-sm font-medium text-slate-800 sm:grid-cols-2">
                {COMPETENCE_ITEMS.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#0284C7]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50/75 px-4 py-1.5 text-xs font-medium text-slate-800 sm:text-sm">
                <span>The student has had a minimum of</span>
                <strong className="font-semibold text-[#0B4F9C]">
                  78 hours 45 minutes
                </strong>
                <span>hands-on experience.</span>
              </p>

              {/* Seal & Signatory Row */}
              <div className="mt-8 flex w-full max-w-lg flex-col items-center justify-between gap-6 border-t border-slate-200/80 pt-6 sm:flex-row">
                <div className="flex items-center gap-3">
                  <svg
                    viewBox="0 0 80 80"
                    className="h-16 w-16 shrink-0"
                    aria-hidden="true"
                  >
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      fill="#FEF9EC"
                      stroke="#C9A227"
                      strokeWidth="2"
                      strokeDasharray="4 2"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="29"
                      fill="none"
                      stroke="#C9A227"
                      strokeWidth="1.2"
                    />
                    <text
                      x="40"
                      y="36"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="bold"
                      fill="#8A6D1B"
                      fontFamily="sans-serif"
                    >
                      OFFICIAL
                    </text>
                    <text
                      x="40"
                      y="48"
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="bold"
                      fill={
                        cert.approvalStatus === "approved"
                          ? "#059669"
                          : cert.approvalStatus === "pending"
                          ? "#B45309"
                          : "#DC2626"
                      }
                      fontFamily="monospace"
                    >
                      {cert.approvalStatus.toUpperCase()}
                    </text>
                  </svg>
                  <div className="text-left">
                    <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      Registry ID
                    </div>
                    <div className="font-mono text-xs font-semibold text-slate-900">
                      {cert.code}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      Issued {cert.issueDate}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center sm:items-end">
                  <div className="h-px w-52 bg-slate-700" />
                  <div className="mt-2 text-xs font-semibold tracking-wide text-slate-900 uppercase">
                    {cert.approvedBy || "Ta’ang Land Immigration Department"}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Authorized Signatory
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function VerifyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#F1F5F9]">
      <SiteHeader active="verify" />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-9">
        <Suspense
          fallback={
            <div className="space-y-4">
              <div className="h-14 animate-pulse rounded-2xl bg-slate-200/80" />
              <div className="h-[520px] animate-pulse rounded-2xl bg-slate-200/80" />
            </div>
          }
        >
          <CertificateRecord params={params} />
        </Suspense>
      </main>
    </div>
  );
}
