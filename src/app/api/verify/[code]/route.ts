import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getCertificateByCode } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  await connection();
  const { code } = await context.params;
  const certificate = await getCertificateByCode(decodeURIComponent(code));
  if (!certificate) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }
  return NextResponse.json({ certificate });
}
