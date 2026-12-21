import type { Metadata } from "next";
import { Montserrat, Inter, Playfair_Display, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Chelle Shock — Pop-Up Homes & Shelters",
  description:
    "High-performance pop-up houses, cabins, and shelters that set up in minutes. Explore our curated collection and start your adventure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${inter.variable} ${playfair.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <head>
        <script src="https://o87-portfolio.pages.dev/o87-tour-agent.js" defer />
      </head>
      <body className="min-h-full flex flex-col bg-black text-white font-inter">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
