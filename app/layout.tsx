import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Product Listing Page | Practice Store",
  description: "A responsive product catalogue and configuration-driven rich grid.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
