const DEFAULT_PUBLIC_ORIGIN = "https://qr-certification-sigma.vercel.app";

export function getPublicVerifyUrl(code: string, token?: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  let base = DEFAULT_PUBLIC_ORIGIN;

  if (configured) {
    base = configured;
  } else if (typeof window !== "undefined") {
    const { origin, hostname } = window.location;
    // Never encode Vercel preview deployment URLs (they require Vercel login)
    const isVercelPreview =
      hostname.endsWith(".vercel.app") && hostname.includes("-projects-");
    base = isVercelPreview ? DEFAULT_PUBLIC_ORIGIN : origin;
  }

  const path = `/verify/${encodeURIComponent(code)}`;
  return token ? `${base}${path}?t=${encodeURIComponent(token)}` : `${base}${path}`;
}
