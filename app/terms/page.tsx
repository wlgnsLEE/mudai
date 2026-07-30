import type { Metadata } from "next";
import Link from "next/link";
import {
  PolicyPageLayout,
  PolicySection,
  type PolicySectionLink,
} from "@/components/policy_page_layout";

export const metadata: Metadata = {
  title: "利用規約",
  description:
    "Quiz Homeのクイズ作成、プレイ、コメントなどを利用する際のルールを説明します。",
  alternates: {
    canonical: "/terms",
  },
};

const sections: PolicySectionLink[] = [
  { id: "scope", label: "目的と適用範囲" },
  { id: "definitions", label: "用語の定義" },
  { id: "agreement", label: "同意と規約の変更" },
  { id: "service", label: "サービスとアカウント" },
  { id: "account", label: "アカウント管理・削除" },
  { id: "content", label: "投稿コンテンツ" },
  { id: "license", label: "権利と利用許諾" },
  { id: "comments", label: "コメント" },
  { id: "prohibited", label: "禁止事項" },
  { id: "moderation", label: "通報と運営上の措置" },
  { id: "availability", label: "変更・中断・終了" },
  { id: "external", label: "外部サービス" },
  { id: "disclaimer", label: "保証と責任" },
  { id: "law", label: "準拠法・紛争" },
];

export default function TermsPage() {
  return (
    <PolicyPageLayout
      title="利用規約"
      description="この規約は、Quiz Homeでクイズを作る人、プレイする人、コメントを投稿する人が、同じ場を安心して利用するための基本ルールです。"
      sections={sections}
      variant="terms"
    >
      <PolicySection id="scope" title="1. 目的と適用範囲">
        <p>
          本規約は、Quiz Home（以下「本サービス」）の提供条件と、
          本サービスを利用するすべての方（以下「利用者」）と運営者との権利義務を定めます。
          本サービス内に個別のルールや注意事項が表示される場合、それらも本規約の一部となります。
        </p>
      </PolicySection>

      <PolicySection id="definitions" title="2. 用語の定義">
        <dl className="divide-y divide-slate-200 border-y border-slate-200">
          <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
            <dt className="font-bold text-slate-900">アカウント利用者</dt>
            <dd>ソーシャルログインを行い、本サービスを利用する方</dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
            <dt className="font-bold text-slate-900">投稿コンテンツ</dt>
            <dd>
              クイズ、問題、解答、画像、説明、タグ、コメント、通報、問い合わせなど、
              利用者が本サービスへ入力または送信する情報
            </dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
            <dt className="font-bold text-slate-900">外部サービス</dt>
            <dd>YouTube、ログインプロバイダーなど、本サービス外の事業者が提供するサービス</dd>
          </div>
        </dl>
      </PolicySection>

      <PolicySection id="agreement" title="3. 同意と規約の変更">
        <p>
          利用者は、本サービスを利用した時点で本規約に同意したものとします。
          同意できない場合は、本サービスを利用しないでください。
        </p>
        <p>
          運営者は、法令の変更、機能の追加、運営上の必要など合理的な理由がある場合、
          本規約を変更できます。通常の変更は適用日の7日前まで、
          利用者に重大な影響を与える変更は原則として30日前までに本サービス内で案内します。
          緊急の安全対策や法令対応では、適用後速やかに案内する場合があります。
        </p>
      </PolicySection>

      <PolicySection id="service" title="4. サービスとアカウント">
        <p>
          本サービスでは、公開クイズの閲覧・プレイやコメント投稿など、
          一部の機能をログインせずに利用できます。クイズの作成・編集・管理、
          通報、個別通知、問い合わせなどにはログインが必要です。
        </p>
        <p>
          ログインにはGoogle、X、LINEなどの外部認証を利用します。
          利用者は、正当な権限を持つ自身のアカウントを使用し、
          登録情報を最新かつ正確に保つものとします。
        </p>
      </PolicySection>

      <PolicySection id="account" title="5. アカウント管理・削除">
        <p>
          利用者は、自身の端末とログインアカウントを適切に管理し、
          第三者による不正利用を知った場合は、速やかに認証元と運営者へ連絡してください。
        </p>
        <p>
          アカウント削除を希望する場合は、
          「お知らせ」のお問い合わせ機能またはプライバシーポリシー記載の窓口へ申し出ることができます。
          削除前に、残したくない公開クイズやコメントを各機能から削除してください。
          法令上の義務、不正防止、権利保護に必要な記録は限定して保持する場合があります。
        </p>
      </PolicySection>

      <PolicySection id="content" title="6. 投稿コンテンツ">
        <p>
          利用者は、自身の投稿コンテンツについて責任を負い、投稿に必要な著作権、
          肖像権、商標権、その他の権利または許可を有していることを確認するものとします。
          他人の個人情報、非公開情報、権利を侵害する素材を投稿してはいけません。
        </p>
        <p>
          公開クイズとコメントは不特定多数が閲覧できます。
          投稿前に公開範囲と内容を確認し、連絡先など公開を望まない情報を入力しないでください。
          詳細は
          <Link
            href="/copyright"
            className="mx-1 text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900"
          >
            著作権・通報について
          </Link>
          を確認してください。
        </p>
      </PolicySection>

      <PolicySection id="license" title="7. 権利とサービス運営に必要な利用許諾">
        <p>
          投稿コンテンツの権利は、利用者または正当な権利者に帰属します。
          利用者は運営者に対し、本サービスの提供、表示、配信、検索、共有用プレビューの生成、
          バックアップ、障害対応、規約違反の確認に必要な範囲で、
          投稿コンテンツを複製、変換、表示、公衆送信する非独占的かつ無償の許諾を与えます。
        </p>
        <p>
          この許諾は本サービスの運営目的に限定され、運営者が投稿コンテンツの所有権を取得するものではありません。
          コンテンツが削除された後も、バックアップ更新や法令対応に必要な短期間、
          限定された複製が残る場合があります。
        </p>
      </PolicySection>

      <PolicySection id="comments" title="8. コメント">
        <p>
          コメントは、利用者が自由に設定したニックネームと削除用パスワードで投稿できます。
          パスワードは復元できない形式で保存され、忘れた場合は本人による削除ができません。
          他人が推測しにくく、他のサービスで使っていないパスワードを設定してください。
        </p>
        <p>
          コメントは投稿日時順に表示され、誰でも通報できます。
          投稿者は正しい削除用パスワードを入力して削除でき、運営者は通報確認や規約違反対応のため削除できます。
        </p>
      </PolicySection>

      <PolicySection id="prohibited" title="9. 禁止事項">
        <p>利用者は、次の行為を行ってはいけません。</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-sky-600">
          <li>法令、公序良俗、本規約に違反する行為</li>
          <li>著作権、肖像権、プライバシー、名誉その他の権利を侵害する行為</li>
          <li>差別、脅迫、嫌がらせ、わいせつ、暴力的表現を含む投稿</li>
          <li>なりすまし、虚偽情報、誤認を招く表示</li>
          <li>マルウェア、危険なリンク、広告、勧誘、同一内容の連続投稿</li>
          <li>自動化された大量アクセス、負荷をかける行為、アクセス制限の回避</li>
          <li>脆弱性、不具合、認証・権限設定を悪用する行為</li>
          <li>他人のアカウント、通知、管理機能へ不正にアクセスする行為</li>
          <li>ランキング、プレイ数、通報機能を不正に操作する行為</li>
          <li>本サービスまたは第三者の運営を妨害し、損害を与える行為</li>
        </ul>
      </PolicySection>

      <PolicySection id="moderation" title="10. 通報と運営上の措置">
        <p>
          運営者は、通報、権利者からの申告、システム上の検知などを確認し、
          規約違反またはその合理的な疑いがある場合、クイズ・コメントの非公開化または削除、
          警告、機能制限、アカウント利用停止など必要な措置を行うことができます。
        </p>
        <p>
          緊急性、被害拡大のおそれ、明白な違反がある場合は事前通知なく対応できます。
          運営者は、すべての投稿を事前監視する義務や、すべての通報に個別回答する義務を負いません。
          虚偽または嫌がらせ目的の通報も禁止します。
        </p>
      </PolicySection>

      <PolicySection id="availability" title="11. サービスの変更・中断・終了">
        <p>
          運営者は、保守、障害、セキュリティ対応、外部サービスの変更、
          災害その他やむを得ない事情により、本サービスの全部または一部を変更、中断、終了できます。
          事前に案内できる場合は、本サービス内で通知します。
        </p>
      </PolicySection>

      <PolicySection id="external" title="12. 外部サービス">
        <p>
          YouTube動画、YouTube Musicに基づく情報、ソーシャルログインなどには、
          各外部サービスの利用規約とプライバシーポリシーも適用されます。
          外部サービスの変更、停止、地域差、表示内容の正確性について、運営者は保証しません。
        </p>
      </PolicySection>

      <PolicySection id="disclaimer" title="13. 保証と責任の範囲">
        <p>
          本サービスは現状有姿で提供されます。運営者は、投稿コンテンツの正確性、完全性、適法性、
          特定目的への適合性、常時利用可能であること、データが失われないことを保証しません。
          クイズの採点、順位、上位割合などは保存されたプレイ記録に基づく参考情報です。
        </p>
        <p>
          利用者と第三者の間で投稿コンテンツや外部サービスに関する問題が発生した場合、
          原則として当事者間で解決するものとします。
          運営者に故意または重大な過失がある場合や、適用法令により責任を制限できない場合を除き、
          運営者は通常かつ直接の損害の範囲で責任を負います。
        </p>
      </PolicySection>

      <PolicySection id="law" title="14. 準拠法・紛争解決">
        <p>
          本規約は、大韓民国の法令に準拠します。
          本サービスに関する問題が生じた場合、利用者と運営者はまず誠実に協議して解決を図ります。
          協議で解決しない場合は、適用される法令により管轄権を有する裁判所を第一審の管轄裁判所とします。
        </p>
      </PolicySection>
    </PolicyPageLayout>
  );
}
