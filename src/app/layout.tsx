import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Road to Offer — Personal Preparation Tracker",
  description:
    "Track daily preparation for DSA, Core subjects, Backend, GenAI, Projects, DBMS, OS, CN, and System Design.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-theme-main text-theme-main font-mono transition-colors duration-150">
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="greyish"
          enableSystem={false}
          themes={[
            "greyish",
            "coffee",
            "light",
            "dark",
            "emerald",
            "cyberpunk",
            "ocean",
            "sakura",
            "sunset",
            "nordic",
          ]}
        >
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1">
            {children}
          </main>
          <Toaster position="bottom-right" theme="light" />
        </ThemeProvider>
      </body>
    </html>
  );
}
