import { Suspense } from "react";
import { connection } from "next/server";
import {
  isAdminAuthenticated,
  isUsingDefaultPassword,
  signCertificateCode,
} from "@/lib/auth";
import { listCertificates } from "@/lib/storage";
import { AdminDashboard } from "@/components/AdminDashboard";

async function AdminLoader() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  const isDefaultPassword = isUsingDefaultPassword();
  const rawCertificates = authenticated ? await listCertificates() : [];
  const initialCertificates = rawCertificates.map((c) => ({
    ...c,
    verifyToken: signCertificateCode(c.code),
  }));

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialIsDefaultPassword={isDefaultPassword}
      initialCertificates={initialCertificates}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F1F5F9]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#0B1F3A]" />
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
