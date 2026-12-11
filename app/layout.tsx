import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScrollScope — CSS Scroll-Driven Animations & animation-range Studio",
  description:
    "Visually tune CSS animation-timeline: scroll() and view(), debug animation-range entry/contain/cover/exit, and export @supports & Tailwind v4 code.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
