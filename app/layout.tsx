import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import NycNowBar from "@/components/NycNowBar";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
const jetbrainsMono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ParkWatch NYC — Filming No-Parking, Street Closures & ASP",
  description:
    "Check NYC filming no-parking permits, DOT street closures, and Alternate Side Parking status before leaving your car on the block.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${newsreader.variable} ${jetbrainsMono.variable} min-h-screen antialiased`}
      >
        <NycNowBar current="park" />
        {children}
      </body>
    </html>
  );
}
