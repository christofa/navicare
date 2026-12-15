import type { Metadata, Viewport } from "next";
import { Newsreader, Figtree } from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";


const display = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  title: "NaviCare: healthcare, navigated for you",
  description: "Talk to a verified doctor, get guided to the right hospital, and own your health records.",
};
export const viewport: Viewport = { themeColor: "#0f4c5c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh antialiased">
        <div className="bg-danfo/30 px-4 py-1.5 text-center text-xs font-medium">
          Test mode: no real money, no real medical advice
        </div>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}