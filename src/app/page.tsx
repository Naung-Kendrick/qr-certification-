import { Lock, QrCode, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9]">
      <SiteHeader active="lookup" />

      <div className="border-b border-[#0B2A5B] bg-[#0B1F3A] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6">
          <span className="inline-flex items-center gap-2 font-medium text-sky-100">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            Official QR-Verified Certificate of Competence Registry
          </span>
          <span className="font-mono text-[11px] text-sky-200/80">
            Signed QR Verification • Privacy Protected
          </span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <section aria-labelledby="portal-heading">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-[#0369A1]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              QR-Only Protected Verification
            </div>

            <h1
              id="portal-heading"
              className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#0B1F3A] sm:text-5xl"
            >
              Scan a certificate QR code to verify.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              To protect student privacy, certificates are{" "}
              <strong className="font-semibold text-slate-900">
                not publicly searchable
              </strong>
              . Each printed Certificate of Competence carries a uniquely signed
              QR code that opens only that specific student&apos;s verified
              record and portrait photo.
            </p>
          </section>

          <aside
            aria-label="How QR verification works"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0369A1]">
                <QrCode className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#0B1F3A]">
                  How Verification Works
                </h2>
                <p className="text-xs text-slate-500">
                  Tamper-proof individual QR access
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-4 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] font-mono text-xs font-semibold text-white">
                  1
                </span>
                <span>
                  <strong className="text-slate-900">Open your phone camera</strong>{" "}
                  and scan the QR code printed on the student&apos;s certificate.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] font-mono text-xs font-semibold text-white">
                  2
                </span>
                <span>
                  <strong className="text-slate-900">
                    Verify photo &amp; details
                  </strong>{" "}
                  directly against the official Ta’ang Land Immigration Department
                  record.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] font-mono text-xs font-semibold text-white">
                  3
                </span>
                <span>
                  <strong className="text-slate-900">
                    Individual access only:
                  </strong>{" "}
                  modifying the URL cannot open any other student&apos;s
                  certificate.
                </span>
              </li>
            </ol>
          </aside>
        </div>
      </main>
    </div>
  );
}
