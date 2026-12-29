import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond";
import "./globals.css";
import "./estate.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "Saaral Real Estate | Premium Properties, Lands & Plots",
  description:
    "Discover premium properties, villas, residential lands and plots with Saaral Real Estate. Connect with our team to find the right property for your future.",
  robots: process.env.NEXT_PUBLIC_PREVIEW_PATH
    ? { index: false, follow: false }
    : undefined,
  openGraph: {
    images: [
      (process.env.NEXT_PUBLIC_PREVIEW_PATH || "") + "/images/homepage1.webp",
    ],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
