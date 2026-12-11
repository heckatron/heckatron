import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import Nav from "@/components/Nav";
import BackgroundArt from "@/components/BackgroundArt";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Taylor Heck",
  description: "Software engineer. President at Backburner Labs. Embedded systems, IoT, and web.",
  metadataBase: new URL("https://heckatron.com"),
  openGraph: {
    siteName: "heckatron",
    type: "website",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text">
        <SessionProvider>
          <BackgroundArt />
          <Nav />
          <main className="flex-1 relative z-10">{children}</main>
          <footer className="relative z-10 border-t border-border py-6 px-6 text-center text-xs text-muted font-mono">
            <span className="text-brand">heckatron.com</span> — built with Next.js · Prisma · Railway
          </footer>
        </SessionProvider>
      </body>
    </html>
  );
}
