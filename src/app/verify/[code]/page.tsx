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

function GoldFoilSeal({ status }: { status: ApprovalStatus }) {
  const statusColor =
    status === "approved"
      ? "#047857"
      : status === "pending"
      ? "#B45309"
      : "#B91C1C";

  // 24-point scalloped gold seal perimeter
  const points = Array.from({ length: 48 })
    .map((_, i) => {
      const angle = (i * Math.PI) / 24;
      const r = i % 2 === 0 ? 44 : 39.5;
      const x = 48 + r * Math.cos(angle);
      const y = 48 + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 96 96" className="h-[76px] w-[76px] shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3DC8B" />
          <stop offset="45%" stopColor="#C9A234" />
          <stop offset="100%" stopColor="#8F6A14" />
        </linearGradient>
        <radialGradient id="sealInner" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFDF5" />
          <stop offset="100%" stopColor="#F7ECC8" />
        </radialGradient>
      </defs>
      <polygon points={points} fill="url(#goldFoil)" />
      <circle cx="48" cy="48" r="34" fill="url(#sealInner)" stroke="#9A7418" strokeWidth="1.2" />
      <circle
        cx="48"
        cy="48"
        r="29.5"
        fill="none"
        stroke="#C5A03F"
        strokeWidth="1"
        strokeDasharray="2.5 2"
      />
      <text
        x="48"
        y="37"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        letterSpacing="1.2"
        fill="#7C5C0E"
        fontFamily="sans-serif"
      >
        OFFICIAL SEAL
      </text>
      <line x1="28" y1="42" x2="68" y2="42" stroke="#C5A03F" strokeWidth="0.8" />
      <text
        x="48"
        y="53"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="800"
        letterSpacing="0.8"
        fill={statusColor}
        fontFamily="monospace"
      >
        {status.toUpperCase()}
      </text>
      <line x1="32" y1="58" x2="64" y2="58" stroke="#C5A03F" strokeWidth="0.8" />
      <text
        x="48"
        y="66"
        textAnchor="middle"
        fontSize="6.2"
        fontWeight="700"
        letterSpacing="1"
        fill="#7C5C0E"
        fontFamily="sans-serif"
      >
        TLG REGISTRY
      </text>
    </svg>
  );
}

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

      {/* Ceremonial Certificate of Competence Card */}
      <article className="print-certificate relative overflow-hidden rounded-2xl border border-[#D4C7A1]/80 bg-gradient-to-br from-[#FFFEFB] via-[#FCFBF6] to-[#F7F5EE] shadow-[0_24px_60px_-20px_rgba(11,31,58,0.22)]">
        {/* Subtle Centered Watermark Emblem */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/iLovePDF2-bg-removed.png"
            alt=""
            className="h-80 w-auto opacity-[0.035] grayscale sm:h-[420px]"
          />
        </div>

        {/* Top-Left Ceremonial Navy & Gold Corner Ribbon */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 220"
          className="pointer-events-none absolute top-0 left-0 h-28 w-36 sm:h-48 sm:w-60"
          fill="none"
        >
          <defs>
            <linearGradient id="tlNavy" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#07172E" />
              <stop offset="55%" stopColor="#0E3368" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <polygon points="0,0 242,0 0,192" fill="url(#tlNavy)" />
          <polygon points="0,0 168,0 0,134" fill="#07172E" fillOpacity="0.5" />
          <line
            x1="242"
            y1="0"
            x2="0"
            y2="192"
            stroke="#C9A234"
            strokeWidth="3"
          />
          <line
            x1="230"
            y1="0"
            x2="0"
            y2="182"
            stroke="#F3DC8B"
            strokeWidth="1"
            strokeOpacity="0.7"
          />
        </svg>

        {/* Bottom-Right Ceremonial Navy & Gold Corner Ribbon */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 220"
          className="pointer-events-none absolute right-0 bottom-0 h-28 w-36 sm:h-48 sm:w-60"
          fill="none"
        >
          <defs>
            <linearGradient id="brNavy" x1="1" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#07172E" />
              <stop offset="55%" stopColor="#0E3368" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <polygon points="260,220 18,220 260,28" fill="url(#brNavy)" />
          <polygon points="260,220 92,220 260,86" fill="#07172E" fillOpacity="0.5" />
          <line
            x1="18"
            y1="220"
            x2="260"
            y2="28"
            stroke="#C9A234"
            strokeWidth="3"
          />
          <line
            x1="30"
            y1="220"
            x2="260"
            y2="38"
            stroke="#F3DC8B"
            strokeWidth="1"
            strokeOpacity="0.7"
          />
        </svg>

        {/* Fine Guilloche Curves (Top-Right & Bottom-Left) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 220"
          className="pointer-events-none absolute top-0 right-0 h-40 w-64 text-[#0369A1]/14 sm:h-52 sm:w-96"
          fill="none"
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <path
              key={i}
              d={`M ${65 + i * 16} -10 Q ${180 + i * 10} ${92 + i * 6}, 430 ${132 + i * 10}`}
              stroke="currentColor"
              strokeWidth="1.15"
            />
          ))}
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 420 220"
          className="pointer-events-none absolute bottom-0 left-0 h-40 w-64 text-[#B4922B]/18 sm:h-52 sm:w-96"
          fill="none"
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <path
              key={i}
              d={`M -10 ${85 + i * 10} Q ${160 - i * 8} ${125 + i * 6}, ${310 - i * 14} 230`}
              stroke="currentColor"
              strokeWidth="1.15"
            />
          ))}
        </svg>

        {/* Double Ceremonial Border Frame (Navy Outer + Gold Inner) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#0B1F3A]/20 sm:inset-4"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3.5 rounded-lg border border-[#C9A234]/55 sm:inset-5"
        />

        {/* Certificate Content */}
        <div className="relative z-10 px-6 py-8 sm:px-14 sm:py-11">
          {/* Crest & Ceremonial Heading */}
          <div className="flex flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/iLovePDF2-bg-removed.png"
              alt="Ta’ang Land Immigration Department emblem"
              className="h-18 w-auto drop-shadow-xs sm:h-24"
            />
            <div className="mt-2.5 text-[11px] font-bold tracking-[0.24em] text-[#8B6914] uppercase">
              {cert.institution || "Ta’ang Land Immigration Department"}
            </div>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-[0.04em] text-[#091B34] sm:text-5xl">
              Certificate of Competence
            </h1>
            <div className="mt-3 flex items-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C9A234] sm:w-14" />
              <span className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase sm:text-xs">
                This is to certify that
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C9A234] sm:w-14" />
            </div>
          </div>

          {/* Mobile-First Order: Portrait first on phones; Right Column on md+ */}
          <div className="mt-6 grid items-start gap-7 md:mt-7 md:grid-cols-[1fr_214px] md:gap-9">
            {/* Student Portrait & QR Badge */}
            <div className="order-first flex flex-col items-center gap-4 md:order-last">
              {/* Ceremonial Matte Portrait Frame */}
              <div className="w-44 overflow-hidden rounded-xl border border-[#C9A234]/60 bg-white p-1.5 shadow-md ring-1 ring-[#0B1F3A]/10 sm:w-48">
                <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cert.photoUrl || "/samples/student-1.svg"}
                    alt={`ID portrait of ${cert.studentName}`}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between rounded-md bg-[#FAF8F2] px-2 py-1">
                  <span className="font-mono text-[11px] font-bold text-[#0B1F3A]">
                    {cert.studentId || cert.code}
                  </span>
                  {cert.approvalStatus === "approved" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              {/* Framed Verification QR */}
              <div className="hidden flex-col items-center rounded-xl border border-[#C9A234]/50 bg-white/95 p-2 shadow-md ring-1 ring-[#0B1F3A]/10 md:flex print:flex">
                <QrCodeDisplay code={cert.code} size={146} compact />
                <span className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                  Scan to Verify
                </span>
              </div>
            </div>

            {/* Center Narrative */}
            <div className="flex flex-col items-center text-center">
              {/* Student Name Plate */}
              <div className="w-full max-w-xl pb-2">
                <h2 className="font-display text-2xl font-bold tracking-[0.04em] text-[#0B4384] uppercase sm:text-4xl">
                  {cert.studentName}
                </h2>
                <div className="mx-auto mt-2.5 flex items-center justify-center gap-2">
                  <span className="h-[1.5px] w-24 bg-gradient-to-r from-transparent to-[#0284C7] sm:w-36" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C9A234]" />
                  <span className="h-[1.5px] w-24 bg-gradient-to-l from-transparent to-[#0284C7] sm:w-36" />
                </div>
              </div>

              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                has satisfactorily completed a course in{" "}
                <strong className="font-semibold text-[#091B34] uppercase">
                  {cert.program || "INFORMATION TECHNOLOGY"}
                </strong>{" "}
                organized and conducted by the{" "}
                <strong className="font-semibold text-[#091B34]">
                  {cert.institution || "Ta’ang Land Immigration Department"}
                </strong>
                , and has demonstrated competence in the practical use of the
                computer software and applications listed below:
              </p>

              {/* Balanced 2 + 2 + 1 Centered Curriculum Card */}
              <ul className="mt-5 grid w-full max-w-lg gap-x-5 gap-y-2.5 rounded-xl border border-[#E2D9C0] bg-white/85 px-5 py-4 text-left text-sm font-medium text-slate-800 shadow-2xs sm:grid-cols-2">
                {COMPETENCE_ITEMS.map((item, idx) => (
                  <li
                    key={item}
                    className={`flex items-center gap-2 ${
                      idx === COMPETENCE_ITEMS.length - 1
                        ? "sm:col-span-2 sm:justify-center sm:border-t sm:border-[#EFEAD8] sm:pt-2.5"
                        : ""
                    }`}
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#0369A1]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#D4C7A1] bg-[#FAF6E8] px-4 py-1.5 text-xs font-medium text-slate-800 sm:text-sm">
                <span>The student has had a minimum of</span>
                <strong className="font-semibold text-[#0B4384]">
                  78 hours 45 minutes
                </strong>
                <span>hands-on experience.</span>
              </p>

              {/* Gold Foil Seal & Authorized Signatory Row */}
              <div className="mt-8 flex w-full max-w-lg flex-col items-center justify-between gap-6 border-t border-[#E5DEC9] pt-6 sm:flex-row">
                <div className="flex items-center gap-3.5">
                  <GoldFoilSeal status={cert.approvalStatus} />
                  <div className="text-left">
                    <div className="text-[10px] font-bold tracking-[0.16em] text-[#8B6914] uppercase">
                      Registry Record
                    </div>
                    <div className="font-mono text-xs font-bold text-[#091B34]">
                      {cert.code}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-600">
                      Issued {cert.issueDate}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center sm:items-end">
                  <div className="h-px w-52 bg-[#0B1F3A]/70" />
                  <div className="mt-2 text-xs font-bold tracking-wide text-[#091B34] uppercase">
                    {cert.approvedBy || "Ta’ang Land Immigration Department"}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-500">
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
