import type { NextConfig } from "next";

const supabaseHostname = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  images: {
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
    ],
  },
};

export default nextConfig;
