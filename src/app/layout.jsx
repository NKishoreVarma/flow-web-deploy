import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Atmosphere from "@/components/Atmosphere";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["300", "400", "600"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const SITE_URL = "https://flowos.dev";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "FLOW — The Operating System for Work.",
  description: "Work is changing. We're building what comes next.",
  // favicon.ico / icon.svg|png / apple-icon.png / opengraph-image.png /
  // twitter-image.png are auto-wired by Next from the app/ directory. The
  // openGraph/twitter blocks below add the textual metadata around them.
  openGraph: {
    title: "FLOW — The Operating System for Work.",
    description: "Work is changing. We're building what comes next.",
    siteName: "FLOW",
    type: "website",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "FLOW — The Operating System for Work.",
    description: "Work is changing. We're building what comes next.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="grain min-h-full bg-bg text-fg font-sans">
        <Atmosphere />
        <SmoothScroll />
        <Nav />
        {children}
      </body>
    </html>
  );
}
