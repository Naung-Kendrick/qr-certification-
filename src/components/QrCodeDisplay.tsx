"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { AlertTriangle, Check, Copy, Download } from "lucide-react";
import { getPublicVerifyUrl } from "@/lib/publicUrl";

interface QrCodeDisplayProps {
  code: string;
  token?: string;
  size?: number;
  compact?: boolean;
}

export function QrCodeDisplay({
  code,
  token,
  size = 180,
  compact = false,
}: QrCodeDisplayProps) {
  const [qrState, setQrState] = useState<{
    dataUrl: string;
    verifyUrl: string;
    isLocalHost: boolean;
  }>({
    dataUrl: "",
    verifyUrl: getPublicVerifyUrl(code, token),
    isLocalHost: false,
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fullUrl = getPublicVerifyUrl(code, token);
    let localFlag = false;
    try {
      const parsed = new URL(fullUrl);
      localFlag =
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1" ||
        parsed.hostname.startsWith("10.") ||
        parsed.hostname.startsWith("192.168.");
    } catch {
      localFlag = false;
    }

    const exportSize = 2000;
    const canvas = document.createElement("canvas");
    canvas.width = exportSize;
    canvas.height = exportSize;

    QRCode.toCanvas(
      canvas,
      fullUrl,
      {
        width: exportSize,
        margin: 2,
        color: {
          dark: "#091B34",
          light: "#FFFFFF",
        },
        errorCorrectionLevel: "H",
      },
      (err) => {
        if (err || cancelled) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setQrState({
            dataUrl: canvas.toDataURL("image/png"),
            verifyUrl: fullUrl,
            isLocalHost: localFlag,
          });
          return;
        }

        const logo = new Image();
        logo.crossOrigin = "anonymous";
        logo.onload = () => {
          if (cancelled) return;
          const padSize = Math.round(exportSize * 0.24);
          const padX = Math.round((exportSize - padSize) / 2);
          const padY = Math.round((exportSize - padSize) / 2);
          const radius = Math.round(padSize * 0.18);

          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.roundRect(padX, padY, padSize, padSize, radius);
          ctx.fill();

          ctx.strokeStyle = "#E2E8F0";
          ctx.lineWidth = 8;
          ctx.stroke();

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";

          const maxLogo = Math.round(padSize * 0.78);
          const ratio = Math.min(maxLogo / logo.width, maxLogo / logo.height);
          const drawW = Math.round(logo.width * ratio);
          const drawH = Math.round(logo.height * ratio);
          const drawX = Math.round((exportSize - drawW) / 2);
          const drawY = Math.round((exportSize - drawH) / 2);

          ctx.drawImage(logo, drawX, drawY, drawW, drawH);
          setQrState({
            dataUrl: canvas.toDataURL("image/png"),
            verifyUrl: fullUrl,
            isLocalHost: localFlag,
          });
        };
        logo.onerror = () => {
          if (!cancelled) {
            setQrState({
              dataUrl: canvas.toDataURL("image/png"),
              verifyUrl: fullUrl,
              isLocalHost: localFlag,
            });
          }
        };
        logo.src = "/iLovePDF2-bg-removed.png";
      }
    );

    return () => {
      cancelled = true;
    };
  }, [code, token]);

  const { dataUrl, verifyUrl, isLocalHost } = qrState;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${code}-qr-logo.png`;
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={
          compact
            ? "bg-white p-0.5"
            : "rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
        }
      >
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt={`QR code for ${code}`}
            width={size}
            height={size}
            className="block rounded-md"
          />
        ) : (
          <div
            style={{ width: size, height: size }}
            className="animate-pulse rounded-md bg-slate-100"
          />
        )}
      </div>

      {!compact && (
        <>
          <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] break-all text-slate-600">
            {verifyUrl}
          </div>

          {isLocalHost && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-left text-[11px] text-amber-900">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                Encoding local address. Download final print QR PNGs after opening
                your live Vercel site.
              </span>
            </div>
          )}

          <div className="flex w-full flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!dataUrl}
              className="btn-press inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132E54] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={handleCopy}
              aria-live="polite"
              className="btn-press inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy URL
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
