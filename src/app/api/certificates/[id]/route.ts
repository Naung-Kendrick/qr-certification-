import { NextResponse } from "next/server";
import { isAdminAuthenticated, signCertificateCode } from "@/lib/auth";
import {
  deleteCertificate,
  getCertificateById,
  updateCertificate,
} from "@/lib/storage";
import type { CertificateInput } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const certificate = await getCertificateById(id);
  if (!certificate) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }
  return NextResponse.json({
    certificate: {
      ...certificate,
      verifyToken: signCertificateCode(certificate.code),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<CertificateInput>;
    const updated = await updateCertificate(id, body);
    return NextResponse.json({
      certificate: {
        ...updated,
        verifyToken: signCertificateCode(updated.code),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update certificate";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await deleteCertificate(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete certificate";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
