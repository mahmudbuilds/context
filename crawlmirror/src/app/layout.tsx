import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getServerAuthToken } from "@/lib/auth-server";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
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
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#0C0C0E] text-[#F5F5F7] antialiased selection:bg-[#FF6B2C]/25 selection:text-white">
        <ConvexClientProvider initialToken={initialToken}>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
