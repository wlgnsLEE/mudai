import type { Metadata, Viewport } from "next";
import { M_PLUS_Rounded_1c, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme_provider";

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

export const metadata: Metadata = {
  title: "Mudai",
  description: "クイズプラットフォーム",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // 👈 이 설정이 주소창 뒤쪽 공간을 강제로 개방합니다.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" }, // 일반모드 상하단 바 색상 (slate-50)
    { media: "(prefers-color-scheme: dark)", color: "#18181b" }, // 다크모드 상하단 바 색상 (zinc-900)
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${mPlusRounded.variable} ${notoSansJp.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-lvh flex flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
