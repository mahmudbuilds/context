import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getServerAuthToken } from "@/lib/auth-server";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CrawlMirror — AI-Crawler Blindness & Shopify 'Sold Out' Leak X-Ray",
  description:
    "See what ChatGPT Search, Perplexity, and Claude Search actually read when they skip your JavaScript — with deterministic Liquid, robots.txt, /llms.txt & JSON-LD fix kits.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialToken = await getServerAuthToken();

  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${geistMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#111010] text-white antialiased selection:bg-[#FF6600]/30 selection:text-white">
        <ConvexClientProvider initialToken={initialToken}>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
