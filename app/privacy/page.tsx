import type { Metadata } from "next";
import { PolicyPageLayout } from "@/components/policy_page_layout";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description: "Quiz Homeで取り扱う情報と、その利用目的についてまとめています。",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <PolicyPageLayout
      title="プライバシーポリシー"
      description="Quiz Homeで取り扱う情報と、その利用目的についてまとめています。"
    >
      <section>
        <h2 className="text-xl font-bold text-white">1. 取得する情報</h2>
        <p className="mt-3">
          Quiz Homeでは、ログイン、クイズ作成、通報、サービス改善のために、
          ユーザーID、メールアドレス、投稿したクイズ情報、通報内容、
          アクセスログ、エラー情報などを取得する場合があります。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">2. 利用目的</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>ログイン状態の管理</li>
          <li>クイズの作成、編集、表示、削除</li>
          <li>通報内容の確認と対応</li>
          <li>不正利用やスパムの防止</li>
          <li>エラー調査、品質改善、セキュリティ向上</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">3. 外部サービス</h2>
        <p className="mt-3">
          Quiz Homeでは、認証、データ保存、エラー監視、外部コンテンツ表示などのために、
          Supabase、Sentry、Vercel、YouTube関連サービスなどを利用する場合があります。
          これらのサービスでは、それぞれのプライバシーポリシーが適用されます。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">4. アクセス解析</h2>
        <p className="mt-3">
          サービス改善のため、Vercel Web Analyticsを利用して、ページの閲覧数、
          参照元、国や地域、ブラウザ、端末種別などの匿名化された集計情報を取得します。
          ユーザーID、メールアドレス、クイズの識別子、検索内容、回答内容、点数は
          アクセス解析へ送信しません。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">5. エラー情報</h2>
        <p className="mt-3">
          サービスの安定性向上のため、エラー発生時にリクエストID、エラー内容、
          発生箇所などを記録する場合があります。
          アクセストークンや回答本文など、不要な機密情報を送信しないよう配慮します。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">6. 情報の管理</h2>
        <p className="mt-3">
          Quiz Homeは、取得した情報を適切に管理し、不正アクセス、漏えい、改ざん、滅失を防ぐため、
          必要な範囲で安全管理措置を講じます。
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">7. お問い合わせ</h2>
        <p className="mt-3">
          個人情報の取り扱いに関するお問い合わせは、Quiz Homeの運営者までご連絡ください。
        </p>
      </section>
    </PolicyPageLayout>
  );
}
