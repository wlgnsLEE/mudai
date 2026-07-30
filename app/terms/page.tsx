import type { Metadata } from "next";
import { PolicyPageLayout } from "@/components/policy_page_layout";

export const metadata: Metadata = {
  title: "利用規約",
  description: "Quiz Homeを利用する際の基本的なルールをまとめています。",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <PolicyPageLayout
      title="利用規約"
      description="Quiz Homeを利用する際の基本的なルールをまとめています。"
    >
      <section>
        <h2 className="text-xl font-bold text-white">
          1. Quiz Homeについて
        </h2>
        <p className="mt-3">
          Quiz Homeは、ユーザーがクイズを作成・公開・プレイできるクイズプラットフォームです。
          ユーザーは、本規約に同意したうえでQuiz Homeを利用するものとします。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">2. アカウント</h2>
        <p className="mt-3">
          クイズの作成、報告、管理対象となる操作にはログインが必要です。
          ユーザーは、自分のアカウントを適切に管理し、第三者に不正利用されないよう注意してください。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">3. 投稿コンテンツ</h2>
        <p className="mt-3">
          ユーザーは、自分が作成・投稿するクイズ、画像、説明文、回答、その他の情報について責任を負います。
          他者の著作権、商標権、プライバシー、名誉、その他の権利を侵害する内容を投稿してはいけません。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">4. 禁止事項</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>権利者の許可なく著作物をアップロードまたは公開する行為</li>
          <li>不適切、攻撃的、差別的、暴力的な内容を投稿する行為</li>
          <li>スパム、荒らし、過度な自動アクセスを行う行為</li>
          <li>サービスの不具合や制限を悪用する行為</li>
          <li>他のユーザーや第三者に損害を与える行為</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">5. 公開停止・削除</h2>
        <p className="mt-3">
          Quiz Homeは、規約違反、権利侵害の可能性、通報、その他運営上必要と判断した場合、
          事前の通知なくクイズを非公開化または削除することがあります。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">6. 外部サービス</h2>
        <p className="mt-3">
          Quiz Homeでは、YouTubeなどの外部サービスのコンテンツや埋め込み機能を利用する場合があります。
          外部サービスの利用には、それぞれのサービスの利用規約やポリシーが適用されます。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">7. 免責</h2>
        <p className="mt-3">
          Quiz Homeは、ユーザーが投稿したコンテンツの正確性、適法性、権利関係について保証しません。
          ユーザー間または第三者との間で発生した問題については、当事者間で解決するものとします。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">8. 規約の変更</h2>
        <p className="mt-3">
          Quiz Homeは、必要に応じて本規約を変更することがあります。
          重要な変更がある場合は、サービス上で通知します。
        </p>
      </section>
    </PolicyPageLayout>
  );
}
