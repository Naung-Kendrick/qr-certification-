"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  RANK_OPTIONS,
  type ApprovalStatus,
  type Certificate,
  type CertificateInput,
  type CertificateRank,
} from "@/lib/types";
import { QrCodeDisplay } from "./QrCodeDisplay";
import { StatusBadge } from "./StatusBadge";

const EMPTY_FORM: CertificateInput = {
  code: "",
  studentName: "",
  studentId: "",
  program: "BASIC COMPUTER PROGRAM",
  institution: "Ta’ang Land Immigration Department",
  issueDate: new Date().toISOString().slice(0, 10),
  rank: "",
  photoUrl: "/samples/student-1.svg",
  approvalStatus: "approved",
  approvedBy: "Ta’ang Land Immigration Department",
  approvedAt: new Date().toISOString().slice(0, 10),
  evidenceNote:
    "Has satisfactorily completed a course in BASIC COMPUTER PROGRAM, organized and conducted by the Ta’ang Land Immigration Department, and has demonstrated competence in the practical use of the following computer software and applications: Windows 11, Microsoft Word 2021, Microsoft Excel 2021, Microsoft PowerPoint 2021, Basic Theoretical Concepts of Information Technology. The student has completed a minimum of 69 hours and 45 minutes of practical, hands-on training.",
  evidenceImageUrl: "/samples/evidence-seal.svg",
};

type PhotoFilter = "all" | "needs-photo" | "uploaded";
type SortOption = "code-asc" | "name-asc" | "needs-photo" | "recent";

function isPlaceholderPhoto(url: string): boolean {
  return !url || url.startsWith("/samples/");
}

interface AdminDashboardProps {
  initialAuthenticated?: boolean;
  initialIsDefaultPassword?: boolean;
  initialCertificates?: Certificate[];
}

export function AdminDashboard({
  initialAuthenticated = false,
  initialIsDefaultPassword = false,
  initialCertificates = [],
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState<boolean>(initialAuthenticated);
  const [isDefaultPassword] = useState(initialIsDefaultPassword);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [certificates, setCertificates] = useState<Certificate[]>(initialCertificates);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  // Filters, sorting, pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ApprovalStatus>("all");
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("code-asc");
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const pageSize = 20;

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CertificateInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoDragging, setPhotoDragging] = useState(false);

  // QR modal state
  const [qrCert, setQrCert] = useState<Certificate | null>(null);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<Certificate | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const loadCertificates = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/certificates", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setLoadError(data.error || "Could not load certificates.");
        return;
      }
      const data = (await res.json()) as { certificates?: Certificate[] };
      setCertificates(data.certificates ?? []);
    } catch {
      setLoadError("Network error while loading registry records.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Escape key closes topmost open modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deleteTarget) {
        setDeleteTarget(null);
      } else if (qrCert) {
        setQrCert(null);
      } else if (editorOpen) {
        setEditorOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget, qrCert, editorOpen]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setAuthError(data.error || "Invalid password. Please try again.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
      loadCertificates();
    } catch {
      setAuthError("Unable to reach server. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setCertificates([]);
  };

  const openCreate = () => {
    const nextNum = String(certificates.length + 1).padStart(3, "0");
    const nextNum4 = String(certificates.length + 1).padStart(4, "0");
    setEditingId(null);
    setFormError("");
    setForm({
      ...EMPTY_FORM,
      code: `CERT-${new Date().getFullYear()}-${nextNum}`,
      studentId: `TISTU-${new Date().getFullYear()}-B2-${nextNum4}`,
      issueDate: new Date().toISOString().slice(0, 10),
      approvedAt: new Date().toISOString().slice(0, 10),
    });
    setEditorOpen(true);
  };

  const openEdit = (cert: Certificate) => {
    setEditingId(cert.id);
    setFormError("");
    setForm({
      code: cert.code,
      studentName: cert.studentName,
      studentId: cert.studentId,
      program: cert.program,
      institution: cert.institution,
      issueDate: cert.issueDate,
      rank: cert.rank ?? "",
      photoUrl: cert.photoUrl,
      approvalStatus: cert.approvalStatus,
      approvedBy: cert.approvedBy,
      approvedAt: cert.approvedAt,
      evidenceNote: cert.evidenceNote,
      evidenceImageUrl: cert.evidenceImageUrl,
    });
    setEditorOpen(true);
  };

  const handlePhotoUpload = async (file: File) => {
    setUploadingPhoto(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("prefix", "student");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFormError(data.error || "Failed to upload photo.");
        return;
      }
      setForm((prev) => ({ ...prev, photoUrl: data.url! }));
      showToast("Student ID photo uploaded");
    } catch {
      setFormError("Upload failed. Check your connection and try again.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const saveRecord = async (): Promise<boolean> => {
    if (!form.code.trim() || !form.studentName.trim() || !form.program.trim()) {
      setFormError("Certificate code, student name, and course are required.");
      return false;
    }

    setSaving(true);
    setFormError("");
    try {
      const url = editingId
        ? `/api/certificates/${editingId}`
        : "/api/certificates";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || "Failed to save certificate.");
        return false;
      }
      await loadCertificates();
      return true;
    } catch {
      setFormError("Network error while saving.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await saveRecord();
    if (ok) {
      setEditorOpen(false);
      showToast(
        editingId ? `Saved changes for ${form.studentName}` : `Created ${form.code}`
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/certificates/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const deletedCode = deleteTarget.code;
        setDeleteTarget(null);
        await loadCertificates();
        showToast(`Deleted ${deletedCode}`);
      }
    } finally {
      setDeleting(false);
    }
  };

  const stats = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let revoked = 0;
    let needsPhoto = 0;
    for (const c of certificates) {
      if (c.approvalStatus === "approved") approved++;
      else if (c.approvalStatus === "pending") pending++;
      else revoked++;
      if (isPlaceholderPhoto(c.photoUrl)) needsPhoto++;
    }
    return {
      total: certificates.length,
      approved,
      pending,
      revoked,
      needsPhoto,
    };
  }, [certificates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = certificates.filter((c) => {
      if (statusFilter !== "all" && c.approvalStatus !== statusFilter) {
        return false;
      }
      if (photoFilter === "needs-photo" && !isPlaceholderPhoto(c.photoUrl)) {
        return false;
      }
      if (photoFilter === "uploaded" && isPlaceholderPhoto(c.photoUrl)) {
        return false;
      }
      if (!q) return true;
      return (
        c.studentName.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.studentId.toLowerCase().includes(q) ||
        c.program.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "code-asc") return a.code.localeCompare(b.code);
      if (sortBy === "name-asc") return a.studentName.localeCompare(b.studentName);
      if (sortBy === "needs-photo") {
        const aMissing = isPlaceholderPhoto(a.photoUrl) ? 0 : 1;
        const bMissing = isPlaceholderPhoto(b.photoUrl) ? 0 : 1;
        if (aMissing !== bMissing) return aMissing - bMissing;
        return a.code.localeCompare(b.code);
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [certificates, search, statusFilter, photoFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = showAll
    ? filtered
    : filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const currentIndex = useMemo(() => {
    if (!editingId) return -1;
    return filtered.findIndex((c) => c.id === editingId);
  }, [editingId, filtered]);

  const handleSaveAndStep = async (delta: -1 | 1) => {
    const nextIdx = currentIndex + delta;
    if (nextIdx < 0 || nextIdx >= filtered.length) return;
    const ok = await saveRecord();
    if (ok) {
      const target = filtered[nextIdx];
      openEdit(target);
      showToast(`Saved & opened ${target.studentName}`);
    }
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#021024] via-[#09152B] to-[#052659] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/30 bg-white p-8 shadow-2xl">
          <div className="mb-6 flex flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/iLovePDF2-bg-removed.png"
              alt="Ta’ang Land Immigration Department emblem"
              className="mb-3 h-14 w-auto object-contain"
            />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Registry Administration
            </div>
            <h1 className="mt-2 font-display text-2xl font-semibold text-[#0B1F3A]">
              Admin Portal Sign In
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Ta’ang Land Immigration Department
            </p>
          </div>

          {isDefaultPassword && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <strong>Local Dev Mode:</strong> Default password is{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                admin123
              </code>
              . Set <code className="font-mono">ADMIN_PASSWORD</code> before
              deploying to Vercel.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  aria-invalid={Boolean(authError)}
                  aria-describedby={authError ? "admin-auth-error" : undefined}
                  required
                  className="w-full rounded-xl border border-slate-300 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 focus:border-[#0369A1]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div
                id="admin-auth-error"
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="btn-press w-full rounded-xl bg-[#052659] py-2.5 font-heading text-sm font-semibold text-white hover:bg-[#1E3A8A] disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Sign In to Admin Portal"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-slate-600 hover:text-[#0B1F3A]"
            >
              ← Back to Public Verification
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F4F9]">
      {/* Official Midnight-Navy & Gold Admin Header matching taanglandimmigration.org */}
      <header className="border-b-2 border-[#D4AF37]/80 bg-gradient-to-r from-[#021024] via-[#052659] to-[#021024] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-3 rounded-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/iLovePDF2-bg-removed.png"
              alt="Ta’ang Land Immigration Department emblem"
              className="h-9 w-auto shrink-0 object-contain"
            />
            <div className="leading-tight">
              <div className="font-heading text-sm font-bold tracking-wide text-white uppercase">
                Ta’ang Land Immigration — Admin
              </div>
              <div className="text-[10px] font-semibold tracking-[0.16em] text-[#D4AF37] uppercase">
                Certificate &amp; Photo Management
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="btn-press rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              Portal Home
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/60 bg-[#0E1627]/70 px-3 py-2 text-xs font-semibold text-white hover:border-[#D4AF37] hover:bg-[#0E1627]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {/* Page Heading + Primary Action */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#0B1F3A]">
              Student Certificates
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Upload student ID photos, correct records, and export QR codes.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="btn-press inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#052659] px-4 py-2.5 font-heading text-sm font-semibold text-white shadow-2xs hover:bg-[#1E3A8A]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Issue Certificate</span>
          </button>
        </div>

        {/* Interactive Summary Cards (including Photo Readiness) */}
        <section
          aria-label="Registry summary"
          className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5"
        >
          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
              setPhotoFilter("all");
            }}
            className={`btn-press rounded-xl border bg-white p-4 text-left shadow-2xs ${
              statusFilter === "all" && photoFilter === "all"
                ? "border-[#0369A1] ring-2 ring-sky-500/15"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="text-xs font-medium text-slate-500">All Records</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
              {stats.total}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter("approved");
              setPhotoFilter("all");
            }}
            className={`btn-press rounded-xl border bg-white p-4 text-left shadow-2xs ${
              statusFilter === "approved"
                ? "border-[#0369A1] ring-2 ring-sky-500/15"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="text-xs font-medium text-slate-500">Approved</div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {stats.approved}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter("pending");
              setPhotoFilter("all");
            }}
            className={`btn-press rounded-xl border bg-white p-4 text-left shadow-2xs ${
              statusFilter === "pending"
                ? "border-[#0369A1] ring-2 ring-sky-500/15"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="text-xs font-medium text-slate-500">Pending</div>
            <div className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums">
              {stats.pending}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter("revoked");
              setPhotoFilter("all");
            }}
            className={`btn-press rounded-xl border bg-white p-4 text-left shadow-2xs ${
              statusFilter === "revoked"
                ? "border-[#0369A1] ring-2 ring-sky-500/15"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="text-xs font-medium text-slate-500">Revoked</div>
            <div className="mt-1 font-mono text-2xl font-bold text-rose-700 tabular-nums">
              {stats.revoked}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
              setPhotoFilter(
                photoFilter === "needs-photo" ? "all" : "needs-photo"
              );
            }}
            className={`btn-press col-span-2 rounded-xl border bg-white p-4 text-left shadow-2xs sm:col-span-1 ${
              photoFilter === "needs-photo"
                ? "border-[#0369A1] ring-2 ring-sky-500/15"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
              <Camera className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>Needs Photo</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#0369A1] tabular-nums">
              {stats.needsPhoto}
            </div>
          </button>
        </section>

        {/* Search, Filter & Sort Controls */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <label htmlFor="admin-search" className="sr-only">
              Search student records
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, code (CERT-2026-048), or student ID..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-9 pl-10 text-sm text-slate-900 focus:border-[#0369A1]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="photo-filter" className="sr-only">
              Filter by photo status
            </label>
            <select
              id="photo-filter"
              value={photoFilter}
              onChange={(e) => setPhotoFilter(e.target.value as PhotoFilter)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700"
            >
              <option value="all">All Photos</option>
              <option value="needs-photo">Needs ID Photo ({stats.needsPhoto})</option>
              <option value="uploaded">
                Photo Uploaded ({stats.total - stats.needsPhoto})
              </option>
            </select>

            <label htmlFor="sort-select" className="sr-only">
              Sort records
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700"
            >
              <option value="code-asc">Sort: Code (001–050)</option>
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="needs-photo">Sort: Needs Photo First</option>
              <option value="recent">Sort: Recently Updated</option>
            </select>
          </div>
        </div>

        {/* Load Error Banner with Retry */}
        {loadError && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={loadCertificates}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* Loading / Empty / Responsive Results */}
        {loading ? (
          <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No certificates match your current filters.
            </p>
            {(search || statusFilter !== "all" || photoFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setPhotoFilter("all");
                }}
                className="btn-press mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card List (below md) */}
            <div className="mt-4 space-y-3 md:hidden">
              {paginated.map((cert) => {
                const needsPhoto = isPlaceholderPhoto(cert.photoUrl);
                return (
                  <div
                    key={cert.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openEdit(cert)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cert.photoUrl || "/samples/student-1.svg"}
                          alt={cert.studentName}
                          className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">
                            {cert.studentName}
                          </div>
                          <div className="font-mono text-xs text-slate-500">
                            {cert.code} • {cert.studentId}
                            {cert.rank && (
                              <span className="ml-1.5 rounded border border-[#D4C7A1] bg-[#FAF6E8] px-1.5 py-0.5 text-[10px] font-bold text-[#0B4384]">
                                {cert.rank}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                      <StatusBadge status={cert.approvalStatus} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <span
                        className={`text-[11px] font-semibold ${
                          needsPhoto ? "text-amber-700" : "text-emerald-700"
                        }`}
                      >
                        {needsPhoto ? "Needs ID Photo" : "Photo Uploaded"}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQrCert(cert)}
                          className="btn-press inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                          QR
                        </button>
                        <Link
                          href={
                            cert.verifyToken
                              ? `/verify/${encodeURIComponent(cert.code)}?t=${encodeURIComponent(cert.verifyToken)}`
                              : `/verify/${encodeURIComponent(cert.code)}`
                          }
                          target="_blank"
                          className="btn-press inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(cert)}
                          className="btn-press inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cert)}
                          aria-label={`Delete ${cert.studentName}`}
                          className="btn-press rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (md and up) */}
            <div className="mt-4 hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Student &amp; Photo</th>
                      <th className="px-4 py-3">Certificate Code</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((cert) => {
                      const needsPhoto = isPlaceholderPhoto(cert.photoUrl);
                      return (
                        <tr
                          key={cert.id}
                          className="transition-colors hover:bg-sky-50/40"
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => openEdit(cert)}
                              className="group flex items-center gap-3 text-left"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cert.photoUrl || "/samples/student-1.svg"}
                                alt={cert.studentName}
                                className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 object-cover transition group-hover:border-sky-400"
                              />
                              <div>
                                <div className="font-semibold text-slate-900 group-hover:text-[#0369A1]">
                                  {cert.studentName}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 font-mono text-xs text-slate-500">
                                  <span>{cert.studentId || "No ID"}</span>
                                  <span
                                    className={`rounded px-1.5 py-0.5 font-sans text-[10px] font-semibold ${
                                      needsPhoto
                                        ? "bg-amber-50 text-amber-800"
                                        : "bg-sky-50 text-[#0369A1]"
                                    }`}
                                  >
                                    {needsPhoto ? "Needs Photo" : "Photo Ready"}
                                  </span>
                                </div>
                              </div>
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-slate-900">
                                {cert.code}
                              </span>
                              {cert.rank && (
                                <span className="rounded border border-[#D4C7A1] bg-[#FAF6E8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0B4384]">
                                  Rank {cert.rank}
                                </span>
                              )}
                            </div>
                            <div className="max-w-xs truncate text-xs text-slate-600">
                              {cert.program}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={cert.approvalStatus} />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setQrCert(cert)}
                                className="btn-press inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                                QR
                              </button>
                              <Link
                                href={
                                  cert.verifyToken
                                    ? `/verify/${encodeURIComponent(cert.code)}?t=${encodeURIComponent(cert.verifyToken)}`
                                    : `/verify/${encodeURIComponent(cert.code)}`
                                }
                                target="_blank"
                                className="btn-press inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                View
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEdit(cert)}
                                className="btn-press inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#132E54]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(cert)}
                                aria-label={`Delete ${cert.studentName}`}
                                className="btn-press rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination Footer */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div>
                Showing{" "}
                <strong className="font-semibold text-slate-900">
                  {showAll ? 1 : (safePage - 1) * pageSize + 1}–
                  {showAll ? filtered.length : Math.min(safePage * pageSize, filtered.length)}
                </strong>{" "}
                of{" "}
                <strong className="font-semibold text-slate-900">
                  {filtered.length}
                </strong>{" "}
                records
              </div>

              <div className="flex items-center gap-2">
                {filtered.length > pageSize && (
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className="btn-press rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {showAll ? "Paginate (20)" : `Show All (${filtered.length})`}
                  </button>
                )}

                {!showAll && totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={safePage === 1}
                      aria-label="Previous page"
                      className="btn-press rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="px-2 font-mono font-semibold text-slate-800">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage === totalPages}
                      aria-label="Next page"
                      className="btn-press rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Create / Edit Modal (backdrop click intentionally disabled to protect unsaved edits) */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="editor-dialog-title"
            className="modal-panel max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2
                  id="editor-dialog-title"
                  className="font-display text-2xl font-semibold text-[#0B1F3A]"
                >
                  {editingId
                    ? "Edit Student & Certificate"
                    : "Issue New Certificate"}
                </h2>
                {editingId && currentIndex >= 0 && (
                  <p className="text-xs text-slate-500">
                    Record {currentIndex + 1} of {filtered.length} in current view
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {form.code && (
                  <Link
                    href={`/verify/${encodeURIComponent(form.code)}`}
                    target="_blank"
                    className="btn-press inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Preview
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Close editor"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              {/* 1. Student Portrait Photo */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setPhotoDragging(true);
                }}
                onDragLeave={() => setPhotoDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setPhotoDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handlePhotoUpload(file);
                }}
                className={`flex flex-col gap-4 rounded-xl border-2 border-dashed p-4 transition sm:flex-row sm:items-center ${
                  photoDragging
                    ? "border-[#0369A1] bg-sky-50/70"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.photoUrl || "/samples/student-1.svg"}
                  alt="Student portrait preview"
                  className="h-28 w-24 shrink-0 rounded-xl border border-slate-200 bg-white object-cover shadow-2xs"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <ImagePlus
                      className="h-4 w-4 text-[#0369A1]"
                      aria-hidden="true"
                    />
                    <span>
                      Student ID Portrait (Drag &amp; drop or select image)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#132E54]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {uploadingPhoto ? "Uploading..." : "Upload ID Photo"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        disabled={uploadingPhoto}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePhotoUpload(file);
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-slate-500">
                      JPG, PNG, WebP (max 4 MB)
                    </span>
                  </div>
                  <label htmlFor="field-photo-url" className="sr-only">
                    Photo URL
                  </label>
                  <input
                    id="field-photo-url"
                    type="text"
                    value={form.photoUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, photoUrl: e.target.value }))
                    }
                    placeholder="/uploads/... or https://..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* 2. Student & Certificate Details */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="field-code"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Certificate Code <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="field-code"
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, code: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="field-student-id"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Student ID
                  </label>
                  <input
                    id="field-student-id"
                    type="text"
                    value={form.studentId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, studentId: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="field-student-name"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Student Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="field-student-name"
                    type="text"
                    required
                    value={form.studentName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        studentName: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="field-rank"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Rank / Grade
                  </label>
                  <select
                    id="field-rank"
                    value={form.rank}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        rank: e.target.value as CertificateRank,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-semibold text-slate-900"
                  >
                    <option value="">— None —</option>
                    {RANK_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="field-issue-date"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Issue Date
                  </label>
                  <input
                    id="field-issue-date"
                    type="date"
                    value={form.issueDate}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, issueDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="field-program"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Course / Program <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="field-program"
                    type="text"
                    required
                    value={form.program}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, program: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="field-institution"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Issuing Department
                  </label>
                  <input
                    id="field-institution"
                    type="text"
                    value={form.institution}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        institution: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              {/* 3. Approval & Internal Registrar Note */}
              <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                <div className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Approval Status &amp; Signatory
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="field-status"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Status
                    </label>
                    <select
                      id="field-status"
                      value={form.approvalStatus}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          approvalStatus: e.target.value as ApprovalStatus,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="revoked">Revoked</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="field-approved-by"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Authorized Signatory
                    </label>
                    <input
                      id="field-approved-by"
                      type="text"
                      value={form.approvedBy}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          approvedBy: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="field-approved-at"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Approval Date
                    </label>
                    <input
                      id="field-approved-at"
                      type="date"
                      value={form.approvedAt}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          approvedAt: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="field-notes"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Internal Registrar Audit Notes{" "}
                    <span className="font-normal text-slate-400">
                      (Admin record only)
                    </span>
                  </label>
                  <textarea
                    id="field-notes"
                    rows={2}
                    value={form.evidenceNote}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        evidenceNote: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                {editingId && currentIndex >= 0 ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveAndStep(-1)}
                      disabled={saving || currentIndex <= 0}
                      className="btn-press inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveAndStep(1)}
                      disabled={saving || currentIndex >= filtered.length - 1}
                      className="btn-press inline-flex items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-[#0369A1] hover:bg-sky-100 disabled:opacity-40"
                    >
                      Save &amp; Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="btn-press rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingPhoto}
                    className="btn-press rounded-xl bg-[#0B1F3A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#132E54] disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Save Changes"
                      : "Create Certificate"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setQrCert(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-dialog-title"
            className="modal-panel w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <span className="font-mono text-xs font-semibold text-slate-500">
                {qrCert.code}
              </span>
              <button
                type="button"
                onClick={() => setQrCert(null)}
                aria-label="Close QR modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h3
              id="qr-dialog-title"
              className="font-display text-xl font-semibold text-[#0B1F3A]"
            >
              {qrCert.studentName}
            </h3>
            <p className="mt-1 mb-5 text-xs text-slate-500">{qrCert.program}</p>

            <QrCodeDisplay
              code={qrCert.code}
              token={qrCert.verifyToken}
              size={196}
            />
          </div>
        </div>
      )}

      {/* Accessible Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="modal-panel w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="delete-dialog-title"
                  className="font-display text-xl font-semibold text-slate-900"
                >
                  Delete Certificate?
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  This will permanently remove{" "}
                  <strong className="font-semibold text-slate-900">
                    {deleteTarget.studentName}
                  </strong>{" "}
                  (<code className="font-mono text-xs">{deleteTarget.code}</code>)
                  from the registry. Anyone scanning its printed QR code will see
                  &ldquo;Certificate Not Found&rdquo;.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="btn-press rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="btn-press rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          <CheckCircle2
            className="h-4 w-4 text-emerald-400"
            aria-hidden="true"
          />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
