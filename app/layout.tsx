import type { Metadata, Viewport } from "next";
import { Quicksand } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ThemeProvider } from "@/components/ThemeProvider";

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-quicksand"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://focus-grove.vercel.app"),
  title: {
    default: "Focus Grove — Grow Your Focus",
    template: "%s — Focus Grove"
  },
  description: "A beautiful Pomodoro productivity app that turns focused tasks into a personal forest.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg"
  },
  openGraph: {
    title: "Focus Grove — Grow Your Focus",
    description: "A beautiful Pomodoro productivity app that turns focused tasks into a personal forest.",
    url: "https://focus-grove.vercel.app",
    siteName: "Focus Grove",
    type: "website"
  },
  appleWebApp: {
    capable: true,
    title: "Focus Grove",
    statusBarStyle: "default"
  }
};

export const viewport: Viewport = {
  themeColor: "#4d7c48"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${quicksand.variable} font-sans font-normal`}>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
