import type { Metadata } from "next";
import Link from "next/link";
import {
  PolicyPageLayout,
  PolicySection,
  type PolicySectionLink,
} from "@/components/policy_page_layout";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description:
    "Quiz Homeが取得する情報、利用目的、外部サービスへの取り扱いについて説明します。",
  alternates: {
    canonical: "/privacy",
  },
};

const sections: PolicySectionLink[] = [
  { id: "principles", label: "基本方針" },
  { id: "information", label: "取得する情報" },
  { id: "purpose", label: "利用目的" },
  { id: "public-content", label: "公開される情報" },
  { id: "providers", label: "外部サービス・国外処理" },
  { id: "analytics", label: "アクセス解析・保存技術" },
  { id: "retention", label: "保存期間と削除" },
  { id: "sharing", label: "第三者への提供" },
  { id: "security", label: "安全管理" },
  { id: "rights", label: "利用者の権利" },
  { id: "changes", label: "方針の変更" },
  { id: "contact", label: "お問い合わせ" },
];

const dataRows = [
  {
    category: "アカウント・認証情報",
    details:
      "Supabase Authが発行するユーザーID、メールアドレス、利用したログインプロバイダー、認証に必要な情報",
  },
  {
    category: "作成・投稿した情報",
    details:
      "クイズのタイトル、説明、問題、解答、ヒント、画像、YouTube URL、タグ、公開設定、コメントのニックネーム・本文・作成日時",
  },
  {
    category: "運営とのやり取り",
    details:
      "クイズ・コメントの通報理由と補足、問い合わせ・要望、運営からの通知と既読状態",
  },
  {
    category: "プレイ・利用情報",
    details:
      "クイズのプレイ回数、匿名の試行ID、出題数、正解数、プレイ日時、お知らせの既読状態",
  },
  {
    category: "技術情報",
    details:
      "IPアドレス、リクエストID、アクセス日時、閲覧ページ、参照元、端末・ブラウザ・地域の概略、エラー・性能情報",
  },
];

const providerRows = [
  {
    name: "Supabase",
    role: "認証、データベース、画像ストレージ",
    data: "アカウント情報、投稿内容、画像、サービス利用データ",
    href: "https://supabase.com/privacy",
  },
  {
    name: "Vercel",
    role: "Webサイト配信、アクセス解析、性能測定",
    data: "閲覧・参照元・端末・地域の集計情報、性能情報",
    href: "https://vercel.com/legal/privacy-notice",
  },
  {
    name: "Fly.io",
    role: "バックエンドAPIの実行",
    data: "IPアドレス、リクエスト情報、サーバーログ",
    href: "https://fly.io/legal/privacy-policy/",
  },
  {
    name: "Sentry",
    role: "エラー監視と障害調査",
    data: "エラー・リクエスト情報、ログイン時のユーザーIDとメールアドレス",
    href: "https://sentry.io/privacy/",
  },
  {
    name: "Upstash",
    role: "検索キャッシュと過度なアクセスの制限",
    data: "検索結果の一時キャッシュ、短期間のアクセス制限用識別子",
    href: "https://upstash.com/trust/privacy.pdf",
  },
  {
    name: "Google・YouTube、X、LINE",
    role: "ソーシャルログイン、動画・音楽情報の検索と表示",
    data: "利用者が許可したアカウント情報、外部コンテンツへのリクエスト情報",
    href: "https://policies.google.com/privacy",
  },
];

export default function PrivacyPage() {
  return (
    <PolicyPageLayout
      title="プライバシーポリシー"
      description="Quiz Homeは、クイズを安心して作成・プレイできるよう、必要な情報だけを目的に沿って取り扱います。本方針では、実際のサービス機能に基づいてその内容を説明します。"
      sections={sections}
      variant="privacy"
    >
      <PolicySection id="principles" title="1. 基本方針">
        <p>
          Quiz Home（以下「本サービス」）の運営者（以下「運営者」）は、
          利用者に関する情報を、適用される法令および本方針に従って取り扱います。
          取得する情報はサービスの提供、安全な運営、品質改善に必要な範囲に限定し、
          目的外の利用や販売は行いません。
        </p>
      </PolicySection>

      <PolicySection id="information" title="2. 取得する情報">
        <p>
          本サービスは、利用する機能に応じて次の情報を取得します。
          ログインせずにクイズをプレイした場合も、プレイ結果や技術情報が記録されることがあります。
        </p>
        <dl className="divide-y divide-slate-200 border-y border-slate-200">
          {dataRows.map((row) => (
            <div
              key={row.category}
              className="grid gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6"
            >
              <dt className="font-bold text-slate-900">{row.category}</dt>
              <dd>{row.details}</dd>
            </div>
          ))}
        </dl>
        <p>
          コメント削除用のパスワードは、そのまま保存せず、ソルト付きハッシュに変換して保存します。
          運営者が元のパスワードを確認したり、再発行したりすることはできません。
        </p>
      </PolicySection>

      <PolicySection id="purpose" title="3. 利用目的">
        <ul className="list-disc space-y-2 pl-5 marker:text-sky-600">
          <li>ログイン、本人識別、アカウント状態の管理</li>
          <li>クイズの作成、編集、公開、プレイ、削除</li>
          <li>コメントの表示、パスワードによる削除確認</li>
          <li>プレイ数、スコア分布、上位割合などの集計</li>
          <li>通報、問い合わせ、要望への確認と対応</li>
          <li>お知らせ、個別メッセージ、対応結果の表示</li>
          <li>不正アクセス、スパム、過度な利用の防止</li>
          <li>障害調査、性能測定、品質およびセキュリティの改善</li>
          <li>法令の遵守、権利侵害や紛争への対応</li>
        </ul>
      </PolicySection>

      <PolicySection id="public-content" title="4. 公開される情報">
        <p>
          公開設定のクイズ、その問題・画像・説明・タグなどは、ログインしていない利用者を含む
          第三者から閲覧されます。コメントのニックネーム、本文、作成日時も公開されます。
          投稿時には、本名、連絡先、住所など公開を望まない個人情報を含めないでください。
        </p>
        <p>
          非公開のクイズや管理画面内の通報・問い合わせ内容は一般公開しません。
          ただし、運営対応、法令遵守、権利保護に必要な担当者が確認する場合があります。
        </p>
      </PolicySection>

      <PolicySection id="providers" title="5. 外部サービス・国外での処理">
        <p>
          本サービスは、運営に必要な範囲で次の外部サービスを利用します。
          各事業者は、運営者の委託先または利用者が直接利用する外部サービスとして、
          各社の方針に従って情報を処理します。
        </p>
        <div className="overflow-x-auto border-y border-slate-200">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="px-4 py-3 font-bold">サービス</th>
                <th className="px-4 py-3 font-bold">利用目的</th>
                <th className="px-4 py-3 font-bold">取り扱う主な情報</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {providerRows.map((provider) => (
                <tr key={provider.name} className="align-top">
                  <td className="px-4 py-4">
                    <Link
                      href={provider.href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900"
                    >
                      {provider.name}
                    </Link>
                  </td>
                  <td className="px-4 py-4">{provider.role}</td>
                  <td className="px-4 py-4">{provider.data}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          これらの事業者の設備所在地や再委託先によって、情報が利用者の居住国以外で保存・処理される場合があります。
          運営者は、サービスの選定と設定を通じて必要な保護措置を講じます。
        </p>
      </PolicySection>

      <PolicySection id="analytics" title="6. アクセス解析・保存技術">
        <p>
          Vercel Web Analyticsでは、ページ閲覧、参照元、国・地域、ブラウザ、
          端末種別などの集計情報を取得します。本サービス側では、管理・作成・ログイン画面を解析対象から除外し、
          クイズ固有のURL、検索語、URLのクエリ文字列を送信しないよう加工しています。
          ユーザーID、メールアドレス、回答内容、点数はアクセス解析へ送信しません。
        </p>
        <p>
          ログイン状態の維持や画面設定の保存には、Cookie、ローカルストレージ、
          セッションストレージなどのブラウザ保存技術を使用します。
          ブラウザでこれらを無効にすると、ログインや一部機能が正常に動作しない場合があります。
        </p>
      </PolicySection>

      <PolicySection id="retention" title="7. 保存期間と削除">
        <ul className="list-disc space-y-2 pl-5 marker:text-sky-600">
          <li>
            アカウント情報は、アカウント削除の申し出への対応またはサービス終了まで保存します。
          </li>
          <li>
            クイズ、画像、コメントは、作成者による削除、運営上の削除、または関連するクイズの削除まで保存します。
          </li>
          <li>
            匿名のプレイ結果は、ランキング・統計の提供に必要な期間保存し、
            その必要がなくなった場合に削除または集計化します。
          </li>
          <li>
            通報、問い合わせ、通知、管理記録は、対応、再発防止、紛争対応に必要な期間保存します。
          </li>
          <li>
            キャッシュ、アクセス制限情報、サーバー・エラーログは、
            セキュリティと障害調査に必要な期間または各委託先の設定期間保存します。
          </li>
        </ul>
        <p>
          法令上の保存義務、権利保護、バックアップの安全な更新に必要な場合は、
          削除後も限定された期間保持することがあります。
        </p>
      </PolicySection>

      <PolicySection id="sharing" title="8. 第三者への提供">
        <p>
          運営者は、利用者の同意がある場合、法令に基づく場合、人の生命・身体・財産の保護に必要な場合、
          またはサービス運営に必要な委託を行う場合を除き、個人情報を第三者へ提供しません。
          利用者情報を第三者へ販売することはありません。
        </p>
      </PolicySection>

      <PolicySection id="security" title="9. 安全管理">
        <p>
          運営者は、アクセス権限の制限、通信の暗号化、データベースの行単位アクセス制御、
          パスワードのハッシュ化、ログへの機密情報混入の抑制など、
          情報の漏えい、改ざん、滅失、不正利用を防ぐための合理的な措置を講じます。
          ただし、インターネット上の通信や電子保存の絶対的な安全性を保証するものではありません。
        </p>
      </PolicySection>

      <PolicySection id="rights" title="10. 利用者の権利">
        <p>
          利用者は、適用される法令の範囲で、自身の個人情報について確認、訂正、削除、
          利用停止を求めることができます。本人確認や対象情報の特定をお願いする場合があります。
          公開済みのクイズやコメントは、可能な場合は各削除機能を先に利用してください。
        </p>
        <p>
          アカウント自体の削除を希望する場合は、下記窓口へご連絡ください。
          法令上の保存義務、不正防止、第三者の権利保護に必要な情報は、直ちに削除できない場合があります。
        </p>
      </PolicySection>

      <PolicySection id="changes" title="11. 本方針の変更">
        <p>
          機能、利用する外部サービス、法令の変更などに応じて本方針を改定することがあります。
          重要な変更は、適用前に本サービス内のお知らせなど分かりやすい方法で案内します。
          最新の内容と適用日は本ページに掲載します。
        </p>
      </PolicySection>

      <PolicySection id="contact" title="12. お問い合わせ">
        <p>
          個人情報の取り扱い、アカウント削除、権利行使に関するお問い合わせは、
          ログイン後の「お知らせ」にあるお問い合わせ機能、または次の窓口からご連絡ください。
        </p>
        <div className="border-l-4 border-sky-500 bg-white px-5 py-4">
          <p className="font-bold text-slate-950">Quiz Home 個人情報対応窓口</p>
          <Link
            href="mailto:mudai@googlegroups.com"
            className="mt-1 inline-block break-all text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900"
          >
            mudai@googlegroups.com
          </Link>
        </div>
      </PolicySection>
    </PolicyPageLayout>
  );
}
