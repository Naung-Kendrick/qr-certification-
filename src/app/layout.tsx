import type { Metadata } from "next";
import { Montserrat, Open_Sans, Tinos, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const openSans = Open_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const tinos = Tinos({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Ta'ang Land Immigration | Official Certificate Registry",
  description:
    "Official QR certificate verification portal of the Ta’ang Land Immigration Department.",
  icons: {
    icon: "/iLovePDF2-bg-removed.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${openSans.variable} ${tinos.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F0F4F9] text-[#090E1A] font-sans selection:bg-[#052659]/15 selection:text-[#021024]">
        {children}
      </body>
    </html>
  );
}
