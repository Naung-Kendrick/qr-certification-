"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  QrCode,
  Search,
  ShieldCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusBadge } from "@/components/StatusBadge";
import type { ApprovalStatus } from "@/lib/types";

interface SearchMatch {
  code: string;
  studentName: string;
  studentId: string;
  program: string;
  approvalStatus: ApprovalStatus;
  photoUrl: string;
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<SearchMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/verify/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { results?: SearchMatch[] };
          setMatches(data.results ?? []);
          setDropdownOpen(true);
          setActiveIndex(-1);
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setSearching(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const navigateToCode = (code: string) => {
    setDropdownOpen(false);
    router.push(`/verify/${encodeURIComponent(code)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && matches[activeIndex]) {
      navigateToCode(matches[activeIndex].code);
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) return;
    if (matches.length === 1) {
      navigateToCode(matches[0].code);
      return;
    }
    navigateToCode(trimmed.toUpperCase());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1 < matches.length ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : matches.length - 1));
    } else if (e.key === "Escape") {
      setDropdownOpen(false);
      setActiveIndex(-1);
    }
  };

  const showDropdown = dropdownOpen && query.trim().length >= 2;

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
            Photo Identity &amp; Credential Verification
          </span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid items-start gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <section aria-labelledby="lookup-heading">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-[#0369A1]">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Certificate Verification Portal
            </div>

            <h1
              id="lookup-heading"
              className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#0B1F3A] sm:text-5xl"
            >
              Verify student credentials in one scan.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Scan a printed certificate QR code or search by{" "}
              <strong className="font-semibold text-slate-900">
                student name, student ID, or certificate code
              </strong>{" "}
              to confirm authenticity and match the student&apos;s portrait
              photo.
            </p>

            {/* Accessible Autocomplete Search */}
            <div ref={containerRef} className="relative mt-8">
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <label htmlFor="verify-search" className="sr-only">
                    Search by student name, student ID, or certificate code
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="verify-search"
                    type="text"
                    role="combobox"
                    aria-expanded={showDropdown}
                    aria-controls="verify-search-results"
                    aria-autocomplete="list"
                    value={query}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuery(val);
                      if (val.trim().length >= 2) {
                        setDropdownOpen(true);
                      } else {
                        setMatches([]);
                        setActiveIndex(-1);
                        setDropdownOpen(false);
                      }
                    }}
                    onFocus={() => {
                      if (query.trim().length >= 2) setDropdownOpen(true);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Search student name or code (e.g. Lway Aye Ki Naw or CERT-2026-001)"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pr-4 pl-10 text-sm text-slate-900 shadow-2xs transition focus:border-[#0369A1]"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-press inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white shadow-2xs hover:bg-[#132E54]"
                >
                  <span>Verify</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              {showDropdown && (
                <div
                  id="verify-search-results"
                  role="listbox"
                  aria-label="Matching certificates"
                  className="absolute right-0 left-0 z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                >
                  {searching && matches.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-500">
                      Searching registry...
                    </div>
                  ) : matches.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-500">
                      No matching student or certificate code found for &ldquo;
                      {query.trim()}&rdquo;.
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {matches.map((item, idx) => (
                        <li
                          key={item.code}
                          role="option"
                          aria-selected={idx === activeIndex}
                        >
                          <Link
                            href={`/verify/${encodeURIComponent(item.code)}`}
                            onClick={() => setDropdownOpen(false)}
                            className={`flex items-center justify-between gap-3 px-4 py-3 transition ${
                              idx === activeIndex
                                ? "bg-sky-50"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.photoUrl || "/samples/student-1.svg"}
                                alt=""
                                className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                              />
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-slate-900">
                                  {item.studentName}
                                </div>
                                <div className="truncate font-mono text-xs text-slate-500">
                                  {item.code}
                                  {item.studentId ? ` • ${item.studentId}` : ""}
                                </div>
                              </div>
                            </div>
                            <StatusBadge status={item.approvalStatus} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>Quick examples:</span>
              {["CERT-2026-001", "CERT-2026-015", "CERT-2026-048"].map((c) => (
                <Link
                  key={c}
                  href={`/verify/${c}`}
                  className="btn-press rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-medium text-slate-700 hover:border-sky-400 hover:text-[#0369A1]"
                >
                  {c}
                </Link>
              ))}
            </div>
          </section>

          {/* How It Works */}
          <aside
            aria-label="Verification safeguards"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0369A1]">
                <QrCode className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#0B1F3A]">
                  Verification Safeguards
                </h2>
                <p className="text-xs text-slate-500">
                  Tamper-resistant photo &amp; record matching
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-4 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] font-mono text-xs font-semibold text-white">
                  1
                </span>
                <span>
                  <strong className="text-slate-900">Scan the QR code</strong>{" "}
                  on the printed Certificate of Competence using any smartphone
                  camera.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] font-mono text-xs font-semibold text-white">
                  2
                </span>
                <span>
                  <strong className="text-slate-900">
                    Compare the live photo
                  </strong>{" "}
                  and student name directly against the official department
                  record.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] font-mono text-xs font-semibold text-white">
                  3
                </span>
                <span>
                  <strong className="text-slate-900">
                    Confirm approval status
                  </strong>{" "}
                  and issue details before accepting the credential.
                </span>
              </li>
            </ol>
          </aside>
        </div>
      </main>
    </div>
  );
}
