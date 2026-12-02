import "./globals.css";

import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";

import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/providers/AuthProvider";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { EmailConfirmBanner } from "@/components/EmailConfirmBanner";

const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  axes: ["SOFT", "WONK", "opsz"],
});

export const metadata: Metadata = {
  title: "Krino - Check your resume before the recruiter does",
  description:
    "A small, focused tool that reads resumes and job descriptions with AI and gives a simple match score plus a short explanation.",
  metadataBase: new URL("https://krino.app"),
  openGraph: {
    type: "website",
    url: "https://krino.app",
    title: "Krino - Check your resume before the recruiter does",
    description:
      "A small, focused tool that reads resumes and job descriptions with AI and gives a simple match score plus a short explanation.",
    siteName: "Krino",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Krino — AI resume matcher",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Krino - Check your resume before the recruiter does",
    description:
      "A small, focused tool that reads resumes and job descriptions with AI and gives a simple match score plus a short explanation.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${fraunces.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('pathwise-theme');var d=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-background font-sans text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
        <ThemeProvider defaultTheme="system">
          <LanguageProvider>
            <AuthProvider>
              <div className="flex min-h-screen flex-col">
                <main className="flex-1">{children}</main>
              </div>
              {/* Sticky banner for unconfirmed emails — auto-hides once confirmed */}
              <EmailConfirmBanner />
              <Toaster />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
