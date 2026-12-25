import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getServerAuthToken } from "@/lib/auth-server";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CrawlMirror — AI-Crawler Blindness & Shopify 'Sold Out' Leak X-Ray",
  description:
    "Compare what browsers render against what non-JS AI search crawlers actually read, detect Shopify Dawn hidden 'Sold out' HTML leaks, and export copy-paste fixes.",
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
      className={`${bricolage.variable} ${instrumentSans.variable} ${ibmPlexMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#111010] text-white antialiased selection:bg-[#FF6600]/28 selection:text-white">
        <ConvexClientProvider initialToken={initialToken}>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
