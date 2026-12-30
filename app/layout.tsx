import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { createSiteMetadata } from "@/lib/seo/metadata";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Preloader } from "@/components/motion/Preloader";
import { AmbientLighting } from "@/components/motion/AmbientLighting";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { ReserveProvider } from "@/components/integrations/ReserveProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyMobileBar } from "@/components/layout/StickyMobileBar";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = createSiteMetadata();

export const viewport: Viewport = {
  themeColor: "#061222",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-night-deep text-cream font-sans antialiased overflow-x-clip">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>

        <MotionProvider>
          <ReserveProvider>
            <Preloader />
            <AmbientLighting />
            <CustomCursor />
            <Header />
            <main id="main-content" className="relative z-10 min-h-screen bg-[#F4EBD9]">
              {children}
            </main>
            <Footer />
            <StickyMobileBar />
          </ReserveProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
