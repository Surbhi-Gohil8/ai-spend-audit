import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAppUrl } from "@/lib/env";

const dm = DM_Sans({
  variable: "--font-dm",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const appUrl = getAppUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Credex — AI Spend Audit",
    template: "%s · Credex",
  },
  description:
    "Mint-grade clarity for AI infrastructure spend. Audit Cursor, Copilot, Claude, ChatGPT, and API bills—get defensible savings and a founder-ready summary.",
  openGraph: {
    title: "Credex — AI Spend Audit",
    description:
      "Benchmark your AI stack, surface overspend, and quantify credible savings—without another dashboard login.",
    url: appUrl,
    siteName: "Credex",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Credex — AI Spend Audit",
    description: "Founder-focused AI cost intelligence. Audit in minutes.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dm.variable} ${newsreader.variable} h-full`}>
      <body className="min-h-full antialiased">
        <Providers>
          <div className="pointer-events-none fixed inset-0 grid-overlay opacity-60" />
          <div className="relative flex min-h-full flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
