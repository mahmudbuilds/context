import type { Metadata } from "next";
import { Geist_Mono, Inter, Newsreader } from "next/font/google";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getServerAuthToken } from "@/lib/auth-server";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CrawlMirror — See Your Website the Way AI Search Sees It",
  description:
    "Check what ChatGPT, Perplexity, and Claude read from your raw HTML, catch hidden Shopify 'Sold out' tags, and get ready-to-paste fixes in seconds.",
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
      className={`${inter.variable} ${newsreader.variable} ${geistMono.variable} light`}
    >
      <body className="min-h-screen bg-[#FFFFFF] text-[#111111] antialiased selection:bg-[#0055FF]/14 selection:text-[#111111]">
        <ConvexClientProvider initialToken={initialToken}>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
