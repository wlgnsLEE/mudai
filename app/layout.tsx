import type { Metadata } from "next";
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
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <main className="absolute inset-0 w-full h-full overflow-y-auto overflow-x-hidden overscroll-none">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
