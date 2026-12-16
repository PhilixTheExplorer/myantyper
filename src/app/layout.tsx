import type { Metadata, Viewport } from "next";
import {
  Courier_Prime,
  Cutive_Mono,
  IBM_Plex_Mono,
  JetBrains_Mono,
  Special_Elite,
} from "next/font/google";
import "./../styles/globals.css";
import { AppHeader } from "@/components/layout/AppHeader";
import { ChromeGate } from "@/components/layout/ChromeGate";
import { KeyboardRequiredNotice } from "@/components/layout/KeyboardRequiredNotice";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HistoryProvider } from "@/components/providers/HistoryProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { JsonLd } from "@/components/ui/JsonLd";
import { GITHUB_REPO_URL, SITE_NAME, SITE_URL } from "@/lib/site";

// Only the default theme's fonts are preloaded; alternate themes load on use.
const cutiveMono = Cutive_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cutive-mono",
  preload: false,
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier-prime",
});

const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-special-elite",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  preload: false,
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains-mono",
  preload: false,
});

// No canonical or social tags here: they would leak onto noindex and 404
// pages. Indexable pages declare their own through pageMetadata.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s · MyanTyper",
  },
  applicationName: SITE_NAME,
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f1e7d0",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${courierPrime.variable} ${cutiveMono.variable} ${specialElite.variable} ${ibmPlexMono.variable} ${jetBrainsMono.variable}`}
    >
      <body>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_URL,
            description:
              "Free, open-source Burmese typing practice, Myanmar Unicode lessons, and typing tests for the Windows Myanmar keyboard.",
            inLanguage: ["en", "my"],
          }}
        />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
            logo: `${SITE_URL}/android-chrome-512x512.png`,
            sameAs: [GITHUB_REPO_URL],
          }}
        />
        <ThemeProvider>
          <HistoryProvider>
            <div className="min-h-dvh relative">
              <div className="mx-auto flex min-h-dvh max-w-screen-xl flex-col px-4 pb-8 pt-3 sm:px-6 sm:pb-12 sm:pt-5 lg:px-8">
                <AppHeader />
                <KeyboardRequiredNotice />
                {children}
                <ChromeGate>
                  <SiteFooter />
                </ChromeGate>
              </div>
            </div>
          </HistoryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
