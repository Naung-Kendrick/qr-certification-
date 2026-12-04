import { NextResponse } from "next/server";
import { connection } from "next/server";
import { isAdminAuthenticated, isUsingDefaultPassword } from "@/lib/auth";

export async function GET() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    isDefaultPassword: isUsingDefaultPassword(),
  });
}
