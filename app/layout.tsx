import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { createSiteMetadata } from "@/lib/seo/metadata";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Preloader } from "@/components/motion/Preloader";
import { AmbientLighting } from "@/components/motion/AmbientLighting";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { ReserveProvider } from "@/components/integrations/ReserveProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyMobileBar } from "@/components/layout/StickyMobileBar";
import "./globals.css";

// Strict 2-family typography system: Cormorant Garamond (serif display) + DM Sans (body/labels)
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

export const metadata: Metadata = createSiteMetadata();

export const viewport: Viewport = {
  themeColor: "#061222",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-[#061222] text-[#F3EDE2] font-sans antialiased overflow-x-clip">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>

        <MotionProvider>
          <ReserveProvider>
            <Preloader />
            <AmbientLighting />
            <CustomCursor />
            <Header />
            <main id="main-content" className="relative z-10 min-h-screen bg-[#F3EDE2]">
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
