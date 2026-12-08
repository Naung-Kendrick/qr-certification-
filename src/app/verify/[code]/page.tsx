import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  isAdminAuthenticated,
  signCertificateCode,
  verifyCertificateToken,
} from "@/lib/auth";
import { getCertificateByCode } from "@/lib/storage";
import { QrCodeDisplay } from "@/components/QrCodeDisplay";
import { PrintButton } from "@/components/PrintButton";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { SiteHeader } from "@/components/SiteHeader";
import type { ApprovalStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Certificate Verification — Ta’ang Land Immigration Department",
  robots: {
    index: false,
    follow: false,
  },
};

const STATUS_META: Record<
  ApprovalStatus,
  {
    label: string;
    bannerBg: string;
    bannerBorder: string;
    badgeBg: string;
    badgeText: string;
    iconColor: string;
    description: string;
  }
> = {
  approved: {
    label: "Verified & Approved",
    bannerBg: "bg-gradient-to-r from-[#021024] via-[#052659] to-[#021024]",
    bannerBorder: "border-[#D4AF37]/55",
    badgeBg: "bg-[#0E1627]/90 border border-[#D4AF37]/70",
    badgeText: "text-[#F3DC8B]",
    iconColor: "text-emerald-400",
    description:
      "Authentic institutional credential verified against the live department registry.",
  },
  pending: {
    label: "Pending Approval",
    bannerBg: "bg-gradient-to-r from-[#021024] via-[#091A38] to-[#021024]",
    bannerBorder: "border-amber-400/55",
    badgeBg: "bg-amber-950/70 border border-amber-400/70",
    badgeText: "text-amber-200",
    iconColor: "text-amber-400",
    description:
      "This record is registered and awaiting final sign-off from the approving authority.",
  },
  revoked: {
    label: "Credential Revoked",
    bannerBg: "bg-gradient-to-r from-[#1A080C] via-[#3A0D16] to-[#1A080C]",
    bannerBorder: "border-rose-400/55",
    badgeBg: "bg-rose-950/80 border border-rose-400/70",
    badgeText: "text-rose-200",
    iconColor: "text-rose-400",
    description:
      "This certificate has been revoked and is no longer valid for verification.",
  },
};

const COMPETENCE_ITEMS = [
  "Windows 11",
  "Microsoft Word 2021",
  "Microsoft Excel 2021",
  "Microsoft PowerPoint 2021",
  "Basic Theoretical Concepts of Information Technology",
];

async function CertificateRecord({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  await connection();
  const { code } = await params;
  const { t } = await searchParams;
  const decodedCode = decodeURIComponent(code);

  const hasValidToken = verifyCertificateToken(decodedCode, t);
  const isAdmin = hasValidToken ? false : await isAdminAuthenticated();

  if (!hasValidToken && !isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <Lock className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-[#0B1F3A]">
          Official QR Scan Required
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          For student privacy and security, certificates can only be viewed by
          scanning the official signed QR code printed on the certificate.
          Manual URL changes or unsigned links are not permitted.
        </p>
      </div>
    );
  }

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
          This credential record does not exist in our verification registry.
          Please scan the official QR code on the certificate again or contact
          the issuing department.
        </p>
      </div>
    );
  }

  const meta = STATUS_META[cert.approvalStatus];
  const signedToken = signCertificateCode(cert.code);

  return (
    <div className="space-y-5 print:space-y-0">
      {/* Verification Trust Bar */}
      <section
        aria-label="Verification status"
        className={`anim-cert-banner no-print flex flex-col gap-3 rounded-2xl border px-4 py-3.5 text-white shadow-md sm:flex-row sm:items-center sm:justify-between sm:px-5 ${meta.bannerBg} ${meta.bannerBorder}`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-heading text-[11px] font-bold tracking-[0.12em] uppercase ${meta.badgeBg} ${meta.badgeText} ${
              cert.approvalStatus === "approved" ? "anim-cert-status-pulse" : ""
            }`}
          >
            {cert.approvalStatus === "approved" && (
              <ShieldCheck className={`h-3.5 w-3.5 ${meta.iconColor}`} aria-hidden="true" />
            )}
            {cert.approvalStatus === "pending" && (
              <Clock className={`h-3.5 w-3.5 ${meta.iconColor}`} aria-hidden="true" />
            )}
            {cert.approvalStatus === "revoked" && (
              <ShieldAlert className={`h-3.5 w-3.5 ${meta.iconColor}`} aria-hidden="true" />
            )}
            {meta.label}
          </span>
          <p className="text-xs font-medium text-slate-200 sm:text-sm">
            {meta.description}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <CopyLinkButton code={cert.code} token={signedToken} />
          <PrintButton />
        </div>
      </section>

      {/* Ceremonial Certificate of Competence Card */}
      <article className="anim-cert-card print-certificate relative overflow-hidden rounded-2xl border border-[#D4C7A1]/80 bg-gradient-to-br from-[#FFFEFB] via-[#FCFBF6] to-[#F7F5EE] shadow-[0_24px_60px_-20px_rgba(11,31,58,0.22)]">
        {/* One-time subtle gold-foil security sheen on arrival */}
        <div
          aria-hidden="true"
          className="anim-cert-sheen pointer-events-none absolute inset-y-0 left-0 z-30 w-1/3 bg-gradient-to-r from-transparent via-[#F3DC8B]/30 to-transparent"
        />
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
              <stop offset="0%" stopColor="#021024" />
              <stop offset="55%" stopColor="#052659" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <polygon points="0,0 242,0 0,192" fill="url(#tlNavy)" />
          <polygon points="0,0 168,0 0,134" fill="#021024" fillOpacity="0.55" />
          <line
            x1="242"
            y1="0"
            x2="0"
            y2="192"
            stroke="#D4AF37"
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
              <stop offset="0%" stopColor="#021024" />
              <stop offset="55%" stopColor="#052659" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <polygon points="260,220 18,220 260,28" fill="url(#brNavy)" />
          <polygon points="260,220 92,220 260,86" fill="#021024" fillOpacity="0.55" />
          <line
            x1="18"
            y1="220"
            x2="260"
            y2="28"
            stroke="#D4AF37"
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
          <div className="anim-cert-crest flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <span
                aria-hidden="true"
                className="hidden h-px w-12 bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-[#D4AF37] sm:block sm:w-20"
              />
              <div className="relative flex items-center justify-center rounded-full border-2 border-[#D4AF37]/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCF9EE] to-[#F3E9C9] p-3 shadow-[0_12px_28px_-12px_rgba(2,16,36,0.3)] ring-4 ring-[#052659]/8 sm:p-3.5 print:p-2 print:shadow-none">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full border border-dashed border-[#052659]/25"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/iLovePDF2-bg-removed.png"
                  alt="Ta’ang Land Immigration Department emblem"
                  className="relative z-10 h-22 w-auto drop-shadow-xs sm:h-28 print:h-18"
                />
              </div>
              <span
                aria-hidden="true"
                className="hidden h-px w-12 bg-gradient-to-l from-transparent via-[#D4AF37]/70 to-[#D4AF37] sm:block sm:w-20"
              />
            </div>
            <div className="mt-3 text-[10px] font-bold tracking-[0.26em] text-[#8B6914] uppercase sm:text-[11px] print:mt-1.5">
              {cert.institution || "Ta’ang Land Immigration Department"}
            </div>
            <h1 className="mt-1.5 w-full max-w-2xl font-display text-[clamp(1.6rem,4.6vw,3.1rem)] font-bold leading-tight tracking-[0.06em] text-[#091B34] sm:whitespace-nowrap print:mt-1 print:text-[2.45rem]">
              Certificate of Competence
            </h1>
            <div className="mt-3 flex w-full max-w-md items-center gap-3.5 print:mt-1.5">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C9A234]/75 to-[#C9A234]" />
              <span className="shrink-0 text-[11px] font-semibold tracking-[0.2em] text-slate-500 uppercase sm:text-xs">
                This is to certify that
              </span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C9A234]/75 to-[#C9A234]" />
            </div>

            {/* Centered Full-Width Student Name Plate aligned directly under Title */}
            <div className="anim-cert-name mt-4 w-full max-w-2xl print:mt-2">
              <h2 className="font-display text-[clamp(1.45rem,3.6vw,2.5rem)] font-bold leading-tight tracking-[0.06em] text-[#0B4384] uppercase print:text-[1.95rem]">
                {cert.studentName}
              </h2>
              <div className="anim-cert-rule mx-auto mt-2.5 flex w-full max-w-md items-center justify-center gap-3 print:mt-1.5">
                <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#0284C7]/70 to-[#0284C7]" />
                <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#D4AF37]" />
                <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#0284C7]/70 to-[#0284C7]" />
              </div>
            </div>
          </div>

          {/* Mobile-First Order: Portrait first on phones; Right Column on md+ and print */}
          <div className="print-cert-grid mt-6 grid items-start gap-7 md:mt-7 md:grid-cols-[1fr_214px] md:gap-9">
            {/* Student Portrait (with stamped official seal on bottom-left corner) & QR Badge */}
            <div className="anim-cert-portrait print-cert-aside order-first flex flex-col items-center gap-4 md:order-last">
              {/* Ceremonial Matte Portrait Frame + Official Stamp */}
              <div className="relative w-52 sm:w-52 print:w-40">
                <div className="overflow-hidden rounded-xl border border-[#C9A234]/60 bg-white p-1.5 shadow-md ring-1 ring-[#0B1F3A]/10">
                  <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cert.photoUrl || "/samples/student-1.svg"}
                      alt={`ID portrait of ${cert.studentName}`}
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-1.5 rounded-md bg-[#FAF8F2] px-2 py-1">
                    <span className="whitespace-nowrap font-mono text-[10px] font-bold tracking-tight text-[#0B1F3A]">
                      {cert.studentId || cert.code}
                    </span>
                    {cert.approvalStatus === "approved" && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap text-emerald-700 ring-1 ring-emerald-200">
                        <BadgeCheck className="h-2.5 w-2.5" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>

                {/* Official Red Ink Stamp overlapping bottom-left of portrait */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/official-seal.png"
                  alt="Official T.L.G (P.S.L.F) Department Seal"
                  className="anim-cert-seal pointer-events-none absolute bottom-7 -left-10 z-20 h-24 w-24 select-none object-contain opacity-95 mix-blend-multiply sm:bottom-8 sm:-left-11 sm:h-28 sm:w-28 print:-bottom-5 print:-left-9 print:h-24 print:w-24"
                />
              </div>

              {/* Framed Verification QR */}
              <div className="print-cert-qr hidden w-52 items-center justify-center rounded-xl border border-[#C9A234]/60 bg-white p-2 shadow-md ring-1 ring-[#0B1F3A]/10 md:flex print:flex print:w-40">
                <QrCodeDisplay code={cert.code} token={signedToken} size={148} compact />
              </div>
            </div>

            {/* Center Narrative */}
            <div className="print-cert-body flex flex-col items-center text-center">

              <p className="anim-cert-body mt-3.5 max-w-xl text-sm leading-relaxed text-slate-700 sm:text-[15px] print:mt-2 print:text-[13px]">
                has satisfactorily completed a course in{" "}
                <strong className="font-semibold text-[#091B34] uppercase">
                  {cert.program || "BASIC COMPUTER PROGRAM"}
                </strong>
                , organized and conducted by the{" "}
                <strong className="font-semibold text-[#091B34]">
                  {cert.institution || "Ta’ang Land Immigration Department"}
                </strong>
                , and has demonstrated competence in the practical use of the
                following computer software and applications:
              </p>

              {/* Balanced 2 + 2 + 1 Centered Curriculum Card */}
              <ul className="anim-cert-body print-cert-competencies mt-5 grid w-full max-w-lg gap-x-5 gap-y-2.5 rounded-xl border border-[#E2D9C0] bg-white/85 px-5 py-4 text-left text-sm font-medium text-slate-800 shadow-2xs sm:grid-cols-2 print:mt-3 print:gap-y-1.5 print:px-4 print:py-2.5 print:text-[13px]">
                {COMPETENCE_ITEMS.map((item, idx) => (
                  <li
                    key={item}
                    className={`flex items-center gap-2 ${idx === COMPETENCE_ITEMS.length - 1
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

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 print:mt-3">
                <p className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#D4C7A1] bg-[#FAF6E8] px-4 py-1.5 text-xs font-medium text-slate-800 sm:text-sm print:py-1 print:text-xs">
                  <span>The student has completed a minimum of</span>
                  <strong className="font-semibold text-[#0B4384]">
                    70 hours
                  </strong>
                  <span>of practical, hands-on training.</span>
                </p>

                {cert.rank && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A234] bg-gradient-to-r from-[#FAF6E8] to-[#F4ECCF] px-4 py-1.5 text-xs font-semibold tracking-wider shadow-2xs sm:text-sm print:py-1 print:text-xs">
                    <span className="text-[11px] font-bold tracking-[0.14em] text-[#8B6914] uppercase">
                      Rank
                    </span>
                    <span className="h-3 w-px bg-[#D4C7A1]" aria-hidden="true" />
                    <span className="font-display text-sm font-bold text-[#0B4384] sm:text-base">
                      {cert.rank}
                    </span>
                  </div>
                )}
              </div>

              {/* Authorized Signatory Row */}
              <div className="print-cert-footer mt-8 flex w-full max-w-lg items-center justify-center border-t border-[#E5DEC9] pt-6 pb-4 sm:pb-2">
                <div className="flex flex-col items-center text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/signature.png"
                    alt="Signature of Tar Ru Jine"
                    className="anim-cert-signature -mb-3 h-20 w-auto object-contain sm:h-24 print:h-18"
                  />
                  <div className="h-px w-52 bg-[#0B1F3A]/70" />
                  <div className="mt-2 font-display text-sm font-bold tracking-wide text-[#091B34]">
                    Tar Ru Jine
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold tracking-wide text-slate-700 uppercase">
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
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  return (
    <div className="print-page-wrapper min-h-screen bg-[#F0F4F9]">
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
          <CertificateRecord params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
