import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HumanizeAI — Make AI Text Undetectable",
  description:
    "Transform AI-generated text into natural, human-sounding writing. Bypass GPTZero, Turnitin, and other AI detectors. Supports Turkish and English.",
  keywords: [
    "AI humanizer",
    "AI text rewriter",
    "bypass AI detection",
    "GPTZero bypass",
    "Turnitin bypass",
    "humanize text",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
