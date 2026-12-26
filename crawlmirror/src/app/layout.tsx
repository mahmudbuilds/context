import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getServerAuthToken } from "@/lib/auth-server";
import "./globals.css";

export const metadata: Metadata = {
  title: "CrawlMirror — AI Search Crawler Inspector & Fix Kits",
  description:
    "See what ChatGPT, Perplexity, and Claude read from your raw HTML, catch hidden Shopify 'Sold out' markup, and download ready-to-paste fixes.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialToken = await getServerAuthToken();

  return (
    <html lang="en" className="light">
      <body className="min-h-screen bg-[#FAFAFB] text-[#0F172A] antialiased selection:bg-[#2563EB]/15 selection:text-[#0F172A]">
        <ConvexClientProvider initialToken={initialToken}>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
