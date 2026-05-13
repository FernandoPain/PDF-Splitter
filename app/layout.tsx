import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF Split",
  description: "Split a PDF by page or range — download locally in your browser",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
