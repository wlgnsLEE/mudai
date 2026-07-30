import type { Metadata } from "next";
import QuizListPage from "./list/page";

const siteUrl = "https://quiz-home.com/";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Quiz Home",
  alternateName: ["クイズホーム", "quiz-home.com"],
  url: siteUrl,
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteStructuredData).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
      <QuizListPage />
    </>
  );
}
