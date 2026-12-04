import { NextResponse } from "next/server";
import { connection } from "next/server";
import { listCertificates } from "@/lib/storage";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();

  if (!q) {
    return NextResponse.json({ results: [] });
  }

  const all = await listCertificates();
  const matches = all
    .filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.studentName.toLowerCase().includes(q) ||
        c.studentId.toLowerCase().includes(q)
    )
    .slice(0, 8)
    .map((c) => ({
      code: c.code,
      studentName: c.studentName,
      studentId: c.studentId,
      program: c.program,
      approvalStatus: c.approvalStatus,
      photoUrl: c.photoUrl,
    }));

  return NextResponse.json({ results: matches });
}
