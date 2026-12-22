import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Product Listing Page",
  description: "A responsive product catalog, powered by Fake Store API."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
