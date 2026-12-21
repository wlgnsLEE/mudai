import type { Metadata } from "next";
import { Cause, M_PLUS_Rounded_1c, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme_provider";
import { SentryUserContext } from "@/components/sentry_user_context";
import { SiteFooter } from "@/components/site_footer";
import { PrivacyAnalytics } from "@/components/privacy_analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";

const DEFAULT_SITE_URL = "https://quiz-home.com";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(
  /\/$/,
  "",
);
const siteName = "Quiz Home";
const siteDescription =
  "Quiz Homeは、好きなテーマでクイズを作成し、みんなで遊べるクイズプラットフォームです";

// M PLUS Rounded 1c 설정
const mPlusRounded = M_PLUS_Rounded_1c({
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-rounded", // CSS 변수 이름 지정
  display: "swap",
  preload: false,
});

// Noto Sans JP 설정
const notoSansJp = Noto_Sans_JP({
  weight: ["400", "500", "700", "900"],
  variable: "--font-noto", // CSS 변수 이름 지정
  display: "swap",
  preload: false,
});

const cause = Cause({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-cause",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: {
    default: `${siteName} | クイズプラットフォーム`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: siteUrl,
    siteName,
    title: `${siteName} | クイズプラットフォーム`,
    description: siteDescription,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "QuizHome - みんなでクイズを楽しもう！",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} | クイズプラットフォーム`,
    description: siteDescription,
    images: [
      {
        url: "/og-image.jpg",
        alt: "QuizHome - みんなでクイズを楽しもう！",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${mPlusRounded.variable} ${notoSansJp.variable} ${cause.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          forcedTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SpeedInsights />
          <SentryUserContext />
          <div className="flex min-h-screen flex-col has-[.hide-site-footer]:[&>footer]:hidden">
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </div>
          <PrivacyAnalytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
