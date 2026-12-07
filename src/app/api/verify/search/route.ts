import { NextResponse } from "next/server";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  await connection();
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Public student directory search is disabled for privacy." },
      { status: 403 }
    );
  }
  return NextResponse.json({ results: [] });
}
