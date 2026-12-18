import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meterline — LLM Cost Optimizer",
  description:
    "Describe your LLM workload and see what you could save with cheaper models, prompt caching, batch pricing and routing. Free, no login.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
