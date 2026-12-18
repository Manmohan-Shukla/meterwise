
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/layout/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Meterwise — Make Every Token Count",
    template: "%s | Meterwise",
  },
  description:
    "Analyze your AI workloads, compare model pricing, and discover cost-saving opportunities with transparent, deterministic calculations.",
  applicationName: "Meterwise",
  keywords: [
    "AI cost optimization",
    "LLM pricing",
    "AI cost calculator",
    "Token cost calculator",
    "LLM optimization",
    "Meterwise",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Meterwise — Make Every Token Count",
    description:
      "Understand your AI expenditure and discover smarter ways to reduce it.",
    siteName: "Meterwise",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Meterwise — Make Every Token Count",
    description:
      "Transparent, deterministic AI cost optimization.",
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <a
            href="#main-content"
            className="
              sr-only focus:not-sr-only
              focus:fixed focus:left-4 focus:top-4
              focus:z-[100] focus:rounded-lg
              focus:bg-primary focus:px-4 focus:py-3
              focus:text-primary-foreground
            "
          >
            Skip to content
          </a>

          <Navbar />

          <main
            id="main-content"
            className="flex-1"
            tabIndex={-1}
          >
            {children}
          </main>

          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
