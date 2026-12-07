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
    <div className="space-y-5 print:space-y-0">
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
        <div className="print-cert-inner relative z-10 px-6 py-8 sm:px-14 sm:py-11">
          {/* Crest & Ceremonial Heading */}
          <div className="flex flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/iLovePDF2-bg-removed.png"
              alt="Ta’ang Land Immigration Department emblem"
              className="h-18 w-auto drop-shadow-xs sm:h-24 print:h-16"
            />
            <div className="mt-2.5 text-[11px] font-bold tracking-[0.24em] text-[#8B6914] uppercase print:mt-1.5">
              {cert.institution || "Ta’ang Land Immigration Department"}
            </div>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-[0.04em] text-[#091B34] sm:text-5xl print:mt-1 print:text-4xl">
              Certificate of Competence
            </h1>
            <div className="mt-3 flex items-center gap-3 print:mt-1.5">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C9A234] sm:w-14" />
              <span className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase sm:text-xs">
                This is to certify that
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C9A234] sm:w-14" />
            </div>
          </div>

          {/* Mobile-First Order: Portrait first on phones; Right Column on md+ and print */}
          <div className="print-cert-grid mt-6 grid items-stretch gap-7 md:mt-7 md:grid-cols-[1fr_204px] md:gap-9">
            {/* Right Rail: Uniform-Width Portrait Card (with red stamp on photo corner) + QR Card */}
            <div className="print-cert-aside order-first mx-auto flex w-[204px] flex-col items-center justify-between gap-4 md:order-last md:mx-0 print:w-[196px]">
              {/* Ceremonial Matte Portrait Frame + Official Stamp */}
              <div className="relative w-full">
                <div className="overflow-hidden rounded-xl border border-[#C9A234]/60 bg-white p-2 shadow-sm ring-1 ring-[#0B1F3A]/10">
                  <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cert.photoUrl || "/samples/student-1.svg"}
                      alt={`ID portrait of ${cert.studentName}`}
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between rounded-md bg-[#FAF8F2] px-2 py-1">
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

                {/* Official Red Ink Stamp overlapping bottom-left of portrait photo (keeps ID strip readable) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/official-seal.png"
                  alt="Official T.L.G (P.S.L.F) Department Seal"
                  className="pointer-events-none absolute bottom-8 -left-11 z-20 h-24 w-24 select-none object-contain opacity-95 mix-blend-multiply sm:bottom-9 sm:-left-12 sm:h-26 sm:w-26 print:bottom-8 print:-left-10 print:h-22 print:w-22"
                />
              </div>

              {/* Framed Verification QR (Exact same width as Portrait Card) */}
              <div className="print-cert-qr hidden w-full flex-col items-center rounded-xl border border-[#C9A234]/60 bg-white/95 p-2.5 shadow-sm ring-1 ring-[#0B1F3A]/10 md:flex print:flex">
                <QrCodeDisplay code={cert.code} size={148} compact />
                <span className="mt-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                  Scan to Verify
                </span>
              </div>
            </div>

            {/* Left Rail: Unified 540px Systematically Aligned Narrative & Footer */}
            <div className="print-cert-body mx-auto flex w-full max-w-[540px] flex-col items-center justify-between text-center">
              <div className="flex w-full flex-col items-center">
                {/* Student Name Plate */}
                <div className="w-full pb-2 print:pb-1">
                  <h2 className="font-display text-2xl font-bold tracking-[0.04em] text-[#0B4384] uppercase sm:text-4xl print:text-3xl">
                    {cert.studentName}
                  </h2>
                  <div className="mx-auto mt-2.5 flex items-center justify-center gap-2 print:mt-1.5">
                    <span className="h-[1.5px] w-28 bg-gradient-to-r from-transparent to-[#0284C7] sm:w-40" />
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#C9A234]" />
                    <span className="h-[1.5px] w-28 bg-gradient-to-l from-transparent to-[#0284C7] sm:w-40" />
                  </div>
                </div>

                <p className="mt-3.5 max-w-[520px] text-balance text-sm leading-relaxed text-slate-700 sm:text-[15px] print:mt-2 print:text-[13px]">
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

                {/* Balanced 2 + 2 + 1 Centered Curriculum Card (Full 540px rail) */}
                <ul className="print-cert-competencies mt-5 grid w-full gap-x-6 gap-y-2.5 rounded-xl border border-[#E2D9C0] bg-white/90 px-6 py-4 text-left text-sm font-medium text-slate-800 shadow-2xs sm:grid-cols-2 print:mt-3 print:gap-y-1.5 print:px-5 print:py-2.5 print:text-[13px]">
                  {COMPETENCE_ITEMS.map((item, idx) => (
                    <li
                      key={item}
                      className={`flex items-center gap-2.5 ${
                        idx === COMPETENCE_ITEMS.length - 1
                          ? "print-cert-competency-last sm:col-span-2 sm:justify-center sm:border-t sm:border-[#EFEAD8] sm:pt-2.5 print:border-t print:border-[#EFEAD8] print:pt-1.5"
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

                {/* Unified Experience + Rank Bar (Matches exact width of Curriculum Card) */}
                <div className="mt-4 flex w-full flex-col items-center justify-between gap-2 rounded-xl border border-[#D4C7A1] bg-gradient-to-r from-[#FAF6E8] via-[#FCF9EF] to-[#F4ECCF] px-5 py-2.5 shadow-2xs sm:flex-row print:mt-3 print:flex-row print:py-1.5">
                  <p className="text-xs font-medium text-slate-800 sm:text-[13px] print:text-xs">
                    Minimum of{" "}
                    <strong className="font-semibold text-[#0B4384]">
                      78 hours 45 minutes
                    </strong>{" "}
                    hands-on experience
                  </p>

                  {cert.rank && (
                    <div className="flex shrink-0 items-center gap-2 sm:border-l sm:border-[#D4C7A1] sm:pl-4 print:border-l print:border-[#D4C7A1] print:pl-4">
                      <span className="text-[11px] font-bold tracking-[0.14em] text-[#8B6914] uppercase">
                        Rank
                      </span>
                      <span className="font-display text-base font-bold text-[#0B4384] print:text-sm">
                        {cert.rank}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Registry Record & Authorized Signatory Row (Bottom-baseline aligned across 540px rail) */}
              <div className="print-cert-footer mt-7 flex w-full flex-col items-center justify-between gap-6 border-t border-[#E5DEC9] pt-5 sm:flex-row sm:items-end print:mt-4 print:pt-3">
                <div className="text-center sm:text-left">
                  <div className="text-[10px] font-bold tracking-[0.16em] text-[#8B6914] uppercase">
                    Registry Record
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-[#091B34]">
                    {cert.code}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    Issued {cert.issueDate}
                  </div>
                </div>

                <div className="flex flex-col items-center text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/signature.png"
                    alt="Signature of Tar Ru Jine"
                    className="-mb-2 h-14 w-auto object-contain print:h-12"
                  />
                  <div className="h-px w-52 bg-[#0B1F3A]/70" />
                  <div className="mt-1.5 font-display text-sm font-bold tracking-wide text-[#091B34]">
                    Tar Ru Jine
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold tracking-wide text-slate-700 uppercase">
                    {cert.approvedBy || "Ta’ang Land Immigration Department"}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-slate-500">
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
    <div className="print-page-wrapper min-h-screen bg-[#F1F5F9]">
      <SiteHeader active="verify" />

      <main className="print-main mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-9">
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
