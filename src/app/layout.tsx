import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SeasonProvider } from "@/components/season-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "You Didn't Know You Needed It — A Cozy Mini-Toolkit",
  description:
    "A colorful, lively, all-client-side collection of tiny tools: coin flip, dice, tally, todo, calculator, periodic table, font styler, notes, draw zone, calendar, birthdays, day-night globe, zen timer, and a pet-the-cat corner. Four seasons themes included.",
  keywords: [
    "mini tools",
    "coin flip",
    "dice roller",
    "scientific calculator",
    "periodic table",
    "notes",
    "drawing",
    "zen timer",
    "globe",
    "seasons theme",
  ],
  authors: [{ name: "Hussain Baig" }],
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "You Didn't Know You Needed It",
    description: "A colorful mini-toolkit with four seasons themes.",
    type: "website",
    images: ["/icon.svg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "You Didn't Know You Needed It",
    description: "A colorful mini-toolkit with four seasons themes.",
    images: ["/icon.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-season="spring">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <SeasonProvider>{children}</SeasonProvider>
        <Toaster />
      </body>
    </html>
  );
}
