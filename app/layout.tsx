import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/organisms/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SHWE MART | Full-Stack E-Commerce",
  description: "Next.js Full-Stack Online Store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="my" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-surface text-main antialiased overflow-x-hidden`}
      >
        <div className="min-h-screen w-full flex flex-col overflow-x-hidden">
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          <div className="flex-1 min-w-0 w-full">{children}</div>
        </div>
      </body>
    </html>
  );
}
