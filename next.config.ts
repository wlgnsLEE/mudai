import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const supabaseHostname = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/opengraph-image",
        destination: "/og-image.jpg",
        permanent: false,
      },
      {
        source: "/quiz",
        has: [
          {
            type: "query",
            key: "id",
            value: "(?<id>[1-9]\\d*)",
          },
        ],
        destination: "/quiz/:id",
        permanent: true,
      },
    ];
  },

  images: {
    qualities: [75, 95],
    remotePatterns: [
      ...(supabaseHostname
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHostname,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),

      // 動画 타입 퀴즈의 YouTube 썸네일
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },

      // 文字だけ 타입 자동 썸네일
      {
        protocol: "https",
        hostname: "placehold.jp",
        pathname: "/**",
      },

      // Quick Start의 YTMusic 아티스트 이미지
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "yt3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "yt3.ggpht.com",
        pathname: "/**",
      },

      // Google 로그인 버튼의 외부 SVG 로고
      {
        protocol: "https",
        hostname: "www.svgrepo.com",
        pathname: "/show/**",
      },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,

  // Source map 업로드용 토큰이다. GitHub에 직접 쓰면 안 된다.
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // CI에서는 업로드 로그를 보여주고, 로컬에서는 조용히 둔다.
  silent: !process.env.CI,

  // 클라이언트 source map을 더 넓게 업로드해서 에러 위치를 읽기 쉽게 한다.
  widenClientFileUpload: true,

  // Sentry logger 코드를 번들에서 제거해 클라이언트 번들을 조금 줄인다.
  disableLogger: true,
});
