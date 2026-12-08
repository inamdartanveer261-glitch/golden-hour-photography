import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Golden Hour — Every Frame Tells a Story",
  description:
    "A premium photography studio capturing weddings, portraits, fashion and life's unforgettable moments.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
