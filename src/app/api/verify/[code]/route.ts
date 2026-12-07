import { NextResponse } from "next/server";
import { connection } from "next/server";
import { isAdminAuthenticated, verifyCertificateToken } from "@/lib/auth";
import { getCertificateByCode } from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  await connection();
  const { code } = await context.params;
  const decodedCode = decodeURIComponent(code);
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("t");

  const hasValidToken = verifyCertificateToken(decodedCode, token);
  const isAdmin = hasValidToken ? false : await isAdminAuthenticated();

  if (!hasValidToken && !isAdmin) {
    return NextResponse.json(
      { error: "Invalid or missing QR verification signature." },
      { status: 403 }
    );
  }

  const certificate = await getCertificateByCode(decodedCode);
  if (!certificate) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }

  // Return only public certificate fields (omit internal admin notes/IDs)
  return NextResponse.json({
    certificate: {
      code: certificate.code,
      studentName: certificate.studentName,
      studentId: certificate.studentId,
      program: certificate.program,
      institution: certificate.institution,
      issueDate: certificate.issueDate,
      rank: certificate.rank,
      photoUrl: certificate.photoUrl,
      approvalStatus: certificate.approvalStatus,
      approvedBy: certificate.approvedBy,
      approvedAt: certificate.approvedAt,
    },
  });
}
