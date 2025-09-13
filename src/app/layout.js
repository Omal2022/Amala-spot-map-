import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Amala Map App - Find the Best Amala Spots",
  description: "Discover and explore the best Amala spots in your area with ratings, reviews, and real-time trending information.",
  keywords: ["Amala", "Map", "Food", "Nigeria", "Restaurant", "Reviews"],
  authors: [{ name: "Amala Map Team" }],
  openGraph: {
    title: "Amala Map App",
    description: "Discover the best Amala spots with ratings and reviews",
    url: "https://amalamap.com",
    siteName: "Amala Map",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Amala Map App",
    description: "Discover the best Amala spots with ratings and reviews",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}