import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PantryPass PH",
  description: "Transparent Stellar testnet aid credits for community pantries"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
