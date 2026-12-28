import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { Navbar } from "@/components/site/navbar";
import { site } from "@/lib/site";
import { SideRail } from "@/components/site/side-rail";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.owner}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.description,
    url: site.url,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#fcfbf9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans">
        <NextTopLoader color="#e24312" height={3} showSpinner={false} />
        <SideRail />
        <div className="pb-16 md:pb-0 md:pl-[72px]">
          <Suspense fallback={<div className="h-16" />}>
            <Navbar />
          </Suspense>
          {children}
        </div>
        <Toaster
          position="bottom-center"
          toastOptions={{ className: "!rounded-full" }}
        />
      </body>
    </html>
  );
}
