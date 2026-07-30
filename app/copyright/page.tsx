import type { Metadata } from "next";
import {
  PolicyPageLayout,
  PolicySection,
  type PolicySectionLink,
} from "@/components/policy_page_layout";

export const metadata: Metadata = {
  title: "著作権・通報について",
  description:
    "Quiz Homeでのクイズ作成時の注意点と、問題のあるコンテンツの通報方法をまとめています。",
  alternates: {
    canonical: "/copyright",
  },
};

const sections: PolicySectionLink[] = [
  { id: "creation", label: "クイズ作成時の注意" },
  { id: "youtube", label: "YouTube動画" },
  { id: "prohibited", label: "禁止される例" },
  { id: "report", label: "通報方法" },
  { id: "response", label: "対応方針" },
  { id: "rights-holder", label: "権利者からの連絡" },
];

export default function CopyrightPage() {
  return (
    <PolicyPageLayout
      title="著作権・通報について"
      description="クイズ作成時の注意点と、問題のあるコンテンツを見つけた場合の通報方法をまとめています。"
      sections={sections}
      variant="copyright"
    >
      <PolicySection id="creation" title="1. クイズ作成時の注意">
        <p>
          クイズを作成する際は、自分で作成した内容、利用許可を得た内容、
          または適法に利用できる内容のみを使用してください。
          権利者の許可なく画像、文章、音声、動画、歌詞、スクリーンショットなどを投稿しないでください。
        </p>
      </PolicySection>

      <PolicySection id="youtube" title="2. YouTube動画について">
        <p>
          Quiz HomeでYouTube動画を利用する場合、動画そのものをQuiz Homeにアップロードするのではなく、
          YouTube上で公開されている動画を参照・埋め込み表示します。
          ただし、動画の利用可否や権利関係はYouTubeおよび権利者のポリシーに従います。
        </p>
      </PolicySection>

      <PolicySection id="prohibited" title="3. 禁止される例">
        <ul className="list-disc space-y-2 pl-5 marker:text-sky-600">
          <li>
            権利者の許可なく画像やスクリーンショットをアップロードすること
          </li>
          <li>歌詞や文章を大量に転載すること</li>
          <li>
            有料コンテンツ、限定公開コンテンツ、違法アップロード動画を利用すること
          </li>
          <li>
            第三者の名誉、プライバシー、肖像権を侵害する内容を投稿すること
          </li>
          <li>他人になりすましたり、誤解を招く情報を投稿すること</li>
        </ul>
      </PolicySection>

      <PolicySection id="report" title="4. 通報方法">
        <p>
          問題のあるクイズを見つけた場合は、クイズ開始画面の
          「このクイズを報告」ボタンから通報できます。
          通報内容は管理者が確認し、必要に応じて非公開化などの対応を行います。
        </p>
      </PolicySection>

      <PolicySection id="response" title="5. 対応方針">
        <p>
          Quiz Homeは、権利侵害や不適切な内容が疑われるクイズについて、
          確認のうえ、非公開化、削除、その他必要な対応を行う場合があります。
          緊急性が高い場合や明らかな違反がある場合は、事前通知なく対応することがあります。
        </p>
      </PolicySection>

      <PolicySection id="rights-holder" title="6. 権利者からの連絡">
        <p>
          権利者本人または代理人からの削除・非公開化依頼については、
          対象クイズ、権利を有することが分かる情報、連絡先を添えて運営者までご連絡ください。
        </p>
      </PolicySection>
    </PolicyPageLayout>
  );
}
