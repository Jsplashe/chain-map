import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chain Map",
  description: "Supply chain mapping with risk scoring and AI summaries",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
