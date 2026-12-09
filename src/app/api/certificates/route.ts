import { NextResponse } from "next/server";
import { isAdminAuthenticated, signCertificateCode } from "@/lib/auth";
import { createCertificate, listCertificates } from "@/lib/storage";
import type { CertificateInput } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const certificates = (await listCertificates()).map((c) => ({
      ...c,
      verifyToken: signCertificateCode(c.code),
    }));
    return NextResponse.json({ certificates });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list certificates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const existingAll = await listCertificates();
    if (existingAll.length >= 50) {
      return NextResponse.json(
        { error: "Fixed 50-student registry limit reached. Edit an existing record instead." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Partial<CertificateInput>;
    if (!body.code?.trim() || !body.studentName?.trim() || !body.program?.trim()) {
      return NextResponse.json(
        { error: "Certificate code, student name, and program are required." },
        { status: 400 }
      );
    }

    const input: CertificateInput = {
      code: body.code.trim().toUpperCase(),
      studentName: body.studentName.trim(),
      studentId: (body.studentId ?? "").trim(),
      program: body.program.trim(),
      institution: (body.institution ?? "Ta’ang Land Immigration Department").trim(),
      issueDate: body.issueDate || new Date().toISOString().slice(0, 10),
      rank: body.rank ?? "",
      photoUrl: body.photoUrl?.trim() || "/samples/student-1.svg",
      approvalStatus: body.approvalStatus || "approved",
      approvedBy: (body.approvedBy ?? "Office of the Academic Registrar").trim(),
      approvedAt: body.approvedAt || new Date().toISOString().slice(0, 10),
      evidenceNote: (body.evidenceNote ?? "").trim(),
      evidenceImageUrl: (body.evidenceImageUrl ?? "").trim(),
    };

    const certificate = await createCertificate(input);
    return NextResponse.json(
      { certificate: { ...certificate, verifyToken: signCertificateCode(certificate.code) } },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create certificate";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
