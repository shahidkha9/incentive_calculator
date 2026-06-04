import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Le Mendoza | Incentive Calculator 2026",
  description: "Field Force Incentive Calculator - Le Mendoza Pharmaceutical Pvt. Ltd.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
