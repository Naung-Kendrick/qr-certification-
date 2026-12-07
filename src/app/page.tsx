import { Lock, QrCode, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F0F4F9]">
      <SiteHeader active="lookup" />

      {/* Deep Midnight-Navy Hero Band matching taanglandimmigration.org */}
      <section
        aria-labelledby="portal-heading"
        className="relative overflow-hidden border-b border-[#1E3A8A]/40 bg-gradient-to-br from-[#021024] via-[#09152B] to-[#052659] text-white"
      >
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#0E1627]/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#D4AF37]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>QR-Only Protected Verification</span>
          </div>

          <h1
            id="portal-heading"
            className="mt-4 max-w-2xl font-heading text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
          >
            Official Certificate Verification Portal
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            To protect student privacy, certificates are{" "}
            <strong className="font-semibold text-white">
              not publicly searchable
            </strong>
            . Each printed Certificate of Competence carries a uniquely signed QR
            code that opens only that specific student&apos;s verified record and
            portrait photo.
          </p>
        </div>
      </section>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Scan the Printed QR Code",
              body: "Open your smartphone camera and point it at the official QR code printed on the student's Certificate of Competence.",
            },
            {
              step: "02",
              title: "Confirm Photo & Details",
              body: "Match the student's live portrait photo, name, student ID, rank, and department seal against the official registry.",
            },
            {
              step: "03",
              title: "Tamper-Proof Individual Access",
              body: "Every QR carries a cryptographic signature. Editing the URL cannot access any other student's certificate.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#052659] font-heading text-xs font-bold text-[#D4AF37]">
                  {item.step}
                </span>
                <QrCode className="h-4 w-4 text-slate-300" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-heading text-base font-bold text-[#021024]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-[#070B14] py-5 text-center text-xs text-slate-400">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2 px-4">
          <ShieldCheck className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          <span>
            Ta’ang Land Immigration Department — Official Credential Registry
          </span>
        </div>
      </footer>
    </div>
  );
}
