import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Certificate, CertificateInput, CertificateRank } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "certificates.json");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const SUPABASE_BUCKET = "certificate-assets";

const STUDENT_NAMES = [
  "Ma Thet Phoo Aung",
  "Maung Min Thike Kyaw",
  "Lway Khin Hnin Si",
  "Lway Am Khin May Chit",
  "Lway Aung Jar Aye",
  "Lway Aye Nandar Soe",
  "Lway Aye Sabel Oo",
  "Lway Nan Sein",
  "Lway Khin San Yee",
  "Mai Pyae Sone Oo",
  "Mai Kyaw Win Htun",
  "Mai Kywam Han",
  "Mai Loim Htun Sein",
  "Mai Yaing San Oo",
  "Mai Kyaw Myint",
  "Mai Naing Lin Aung",
  "Mai Yan Naing Oo",
  "Mai Naing Aung Hein",
  "Mai Nyi Than Aung",
  "Lway Nwe Ni Aung",
  "Lway Kwe Han",
  "Lway Yin Yin Win",
  "Lway Aye Po Sa Ngar",
  "Lway Htet Wai Wai Khaing",
  "Lway Ee Thet Pan Htwar",
  "Lway Ee Khaing Khaing Lay",
  "Lway Ee Phyo Aung",
  "Lway Yeim Nwam",
  "Lway Ee Sein Nu",
  "Lway Aye Si",
  "Lway Ee Kham Swe",
  "Mai Khay Jar",
  "Lway Yay Aung Aye",
  "Lway Poe Ei Phyu",
  "Lway Aye Aye Myint",
  "Lway Su Su Htwe",
  "Lway Am Phaung",
  "Lway Thazin Phyo",
  "Lway Aye Khin",
  "Lway Nandar Htwe",
  "Lway Phyo Thiri",
  "Mai Kar Lar",
  "Mai Nyi Aung",
  "Lway Aye Myo Lwin",
  "Lway Moe Aung",
  "Lway Yay Kyar",
  "Mai Thet Lin Htun",
  "Lway Aye Ki Naw",
  "Lway Ee Saing Aye",
  "Lway Aye Than Oo",
];

const SEED_CERTIFICATES: Certificate[] = STUDENT_NAMES.map((studentName, idx) => {
  const num = String(idx + 1).padStart(3, "0");
  const num4 = String(idx + 1).padStart(4, "0");
  const isMalePrefix = studentName.startsWith("Maung ") || studentName.startsWith("Mai ");
  const timestamp = new Date(Date.UTC(2026, 11, 1, 9, idx)).toISOString();
  return {
    id: `00000000-0000-4000-8000-000000000${num}`,
    code: `CERT-2026-${num}`,
    studentName,
    studentId: `TISTU-2026-B2-${num4}`,
    program: "BASIC COMPUTER PROGRAM",
    institution: "Ta’ang Land Immigration Department",
    issueDate: "2026-12-01",
    rank: "",
    photoUrl: isMalePrefix ? "/samples/student-1.svg" : "/samples/student-2.svg",
    approvalStatus: "approved",
    approvedBy: "Ta’ang Land Immigration Department",
    approvedAt: "2026-12-01",
    evidenceNote:
      "Has satisfactorily completed a course in BASIC COMPUTER PROGRAM, organized and conducted by the Ta’ang Land Immigration Department, and has demonstrated competence in the practical use of the following computer software and applications: Windows 11, Microsoft Word 2021, Microsoft Excel 2021, Microsoft PowerPoint 2021, Basic Theoretical Concepts of Information Technology. The student has completed a minimum of 69 hours and 45 minutes of practical, hands-on training.",
    evidenceImageUrl: "/samples/evidence-seal.svg",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
});

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

interface SupabaseRow {
  id: string;
  code: string;
  student_name: string;
  student_id: string;
  program: string;
  institution: string;
  issue_date: string;
  rank?: string | null;
  photo_url: string;
  approval_status: Certificate["approvalStatus"];
  approved_by: string;
  approved_at: string;
  evidence_note: string;
  evidence_image_url: string;
  created_at: string;
  updated_at: string;
}

function mapRowToCertificate(row: SupabaseRow): Certificate {
  return {
    id: row.id,
    code: row.code,
    studentName: row.student_name,
    studentId: row.student_id,
    program: row.program,
    institution: row.institution,
    issueDate: row.issue_date,
    rank: ((row.rank ?? "") as CertificateRank),
    photoUrl: row.photo_url,
    approvalStatus: row.approval_status,
    approvedBy: row.approved_by,
    approvedAt: row.approved_at,
    evidenceNote: row.evidence_note,
    evidenceImageUrl: row.evidence_image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCertificateToRow(cert: Certificate): SupabaseRow {
  return {
    id: cert.id,
    code: cert.code,
    student_name: cert.studentName,
    student_id: cert.studentId,
    program: cert.program,
    institution: cert.institution,
    issue_date: cert.issueDate,
    rank: cert.rank ?? "",
    photo_url: cert.photoUrl,
    approval_status: cert.approvalStatus,
    approved_by: cert.approvedBy,
    approved_at: cert.approvedAt,
    evidence_note: cert.evidenceNote,
    evidence_image_url: cert.evidenceImageUrl,
    created_at: cert.createdAt,
    updated_at: cert.updatedAt,
  };
}

async function ensureLocalDataFile(): Promise<Certificate[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Certificate[];
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify(SEED_CERTIFICATES, null, 2), "utf-8");
    return SEED_CERTIFICATES;
  }
}

async function writeLocalDataFile(items: Certificate[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

export async function listCertificates(): Promise<Certificate[]> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as SupabaseRow[]).map(mapRowToCertificate);
  }

  const items = await ensureLocalDataFile();
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getCertificateByCode(code: string): Promise<Certificate | null> {
  const normalized = code.trim().toUpperCase();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .ilike("code", normalized)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapRowToCertificate(data as SupabaseRow) : null;
  }

  const items = await ensureLocalDataFile();
  return items.find((c) => c.code.trim().toUpperCase() === normalized) ?? null;
}

export async function getCertificateById(id: string): Promise<Certificate | null> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapRowToCertificate(data as SupabaseRow) : null;
  }

  const items = await ensureLocalDataFile();
  return items.find((c) => c.id === id) ?? null;
}

export async function createCertificate(input: CertificateInput): Promise<Certificate> {
  const now = new Date().toISOString();
  const normalizedCode = input.code.trim().toUpperCase();

  const existing = await getCertificateByCode(normalizedCode);
  if (existing) {
    throw new Error(`Certificate code "${normalizedCode}" already exists.`);
  }

  const cert: Certificate = {
    ...input,
    code: normalizedCode,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("certificates")
      .insert(mapCertificateToRow(cert))
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRowToCertificate(data as SupabaseRow);
  }

  const items = await ensureLocalDataFile();
  items.unshift(cert);
  await writeLocalDataFile(items);
  return cert;
}

export async function updateCertificate(
  id: string,
  updates: Partial<CertificateInput>
): Promise<Certificate> {
  const now = new Date().toISOString();
  const existing = await getCertificateById(id);
  if (!existing) {
    throw new Error("Certificate not found.");
  }

  const nextCode = updates.code ? updates.code.trim().toUpperCase() : existing.code;
  if (nextCode !== existing.code) {
    const duplicate = await getCertificateByCode(nextCode);
    if (duplicate && duplicate.id !== id) {
      throw new Error(`Certificate code "${nextCode}" is already used by another record.`);
    }
  }

  const merged: Certificate = {
    ...existing,
    ...updates,
    code: nextCode,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: now,
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("certificates")
      .update(mapCertificateToRow(merged))
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRowToCertificate(data as SupabaseRow);
  }

  const items = await ensureLocalDataFile();
  const idx = items.findIndex((c) => c.id === id);
  items[idx] = merged;
  await writeLocalDataFile(items);
  return merged;
}

export async function deleteCertificate(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("certificates").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const items = await ensureLocalDataFile();
  const filtered = items.filter((c) => c.id !== id);
  await writeLocalDataFile(filtered);
}

export async function saveUploadedImage(file: File, prefix = "asset"): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const extMatch = file.name.match(/\.(png|jpe?g|webp|gif|svg)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : "png";
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(filename, bytes, {
        contentType: file.type || "image/png",
        upsert: false,
      });
    if (error) throw new Error(`Storage upload failed: ${error.message}`);
    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filename);
    return data.publicUrl;
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, filename), bytes);
  return `/uploads/${filename}`;
}
