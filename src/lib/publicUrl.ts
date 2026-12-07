const DEFAULT_PUBLIC_ORIGIN = "https://qr-certification-sigma.vercel.app";

export function getPublicVerifyUrl(code: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (configured) {
    return `${configured}/verify/${encodeURIComponent(code)}`;
  }

  if (typeof window !== "undefined") {
    const { origin, hostname } = window.location;
    // Never encode Vercel preview deployment URLs (they require Vercel login)
    const isVercelPreview =
      hostname.endsWith(".vercel.app") && hostname.includes("-projects-");
    const base = isVercelPreview ? DEFAULT_PUBLIC_ORIGIN : origin;
    return `${base}/verify/${encodeURIComponent(code)}`;
  }

  return `${DEFAULT_PUBLIC_ORIGIN}/verify/${encodeURIComponent(code)}`;
}
