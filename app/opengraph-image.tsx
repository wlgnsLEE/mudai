import { ImageResponse } from "next/og";

export const alt = "Quiz Home - クイズプラットフォーム";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #0f172a 0%, #172554 45%, #7c2d12 100%)",
          color: "white",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 34,
            fontWeight: 800,
            color: "#bae6fd",
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
              background: "rgba(255, 255, 255, 0.14)",
              border: "1px solid rgba(255, 255, 255, 0.24)",
            }}
          >
            Q
          </div>
          Quiz Home
        </div>

        <div
          style={{
            marginTop: 56,
            fontSize: 78,
            lineHeight: 1.12,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            maxWidth: 920,
          }}
        >
          好きなテーマで作って、遊べるクイズプラットフォーム
        </div>

        <div
          style={{
            marginTop: 34,
            fontSize: 30,
            lineHeight: 1.5,
            color: "#cbd5e1",
            maxWidth: 860,
          }}
        >
          画像・文字・動画クイズを作成し、みんなで楽しめます。
        </div>
      </div>
    ),
    size,
  );
}
