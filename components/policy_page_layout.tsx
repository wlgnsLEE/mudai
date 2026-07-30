import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpenCheck,
  Copyright,
  ShieldCheck,
} from "lucide-react";

export type PolicySectionLink = {
  id: string;
  label: string;
};

type PolicyPageLayoutProps = {
  title: string;
  description: string;
  children: ReactNode;
  sections?: PolicySectionLink[];
  variant?: "privacy" | "terms" | "copyright";
  updatedAt?: string;
  effectiveAt?: string;
};

type PolicySectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

const POLICY_ICONS = {
  privacy: ShieldCheck,
  terms: BookOpenCheck,
  copyright: Copyright,
};

const POLICY_LABELS = {
  privacy: "PRIVACY",
  terms: "TERMS",
  copyright: "COPYRIGHT",
};

const PolicyNavigation = ({
  sections,
}: {
  sections: PolicySectionLink[];
}) => (
  <ol className="space-y-1">
    {sections.map((section, index) => (
      <li key={section.id}>
        <a
          href={`#${section.id}`}
          className="group flex min-h-9 items-start gap-3 border-l-2 border-slate-200 py-2 pl-3 text-sm leading-5 text-slate-600 transition-colors hover:border-sky-500 hover:text-sky-800"
        >
          <span className="w-5 shrink-0 font-sans text-xs font-bold text-slate-400 group-hover:text-sky-600">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span>{section.label}</span>
        </a>
      </li>
    ))}
  </ol>
);

export const PolicySection = ({
  id,
  title,
  children,
}: PolicySectionProps) => (
  <section
    id={id}
    className="scroll-mt-8 border-t border-slate-200 py-10 first:border-t-0 first:pt-0"
  >
    <h2 className="text-xl font-black leading-8 text-slate-950 sm:text-2xl">
      {title}
    </h2>
    <div className="mt-4 space-y-4 text-[15px] leading-8 text-slate-700">
      {children}
    </div>
  </section>
);

export const PolicyPageLayout = ({
  title,
  description,
  children,
  sections = [],
  variant = "terms",
  updatedAt = "2026年7月31日",
  effectiveAt = "2026年7月31日",
}: PolicyPageLayoutProps) => {
  const Icon = POLICY_ICONS[variant];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#policy-main"
        className="sr-only z-50 bg-slate-950 px-4 py-3 text-sm font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        本文へ移動
      </a>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-5 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="group inline-flex min-h-10 items-center gap-2 text-sm font-bold text-slate-600 transition-colors hover:text-sky-700"
            >
              <ArrowLeft
                className="h-4 w-4 transition-transform group-hover:-translate-x-1"
                aria-hidden
              />
              クイズ一覧へ戻る
            </Link>
            <Link
              href="/"
              className="text-sm font-black text-slate-900 transition-colors hover:text-sky-700"
            >
              Quiz Home
            </Link>
          </div>

          <div className="max-w-3xl pb-8 pt-12 sm:pb-12 sm:pt-16">
            <div className="flex items-center gap-2 text-xs font-black text-sky-700">
              <Icon className="h-4 w-4" aria-hidden />
              <span className="font-sans">{POLICY_LABELS[variant]}</span>
            </div>
            <h1 className="mt-4 text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              {description}
            </p>
            <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-2 text-xs text-slate-500">
              <div className="flex gap-2">
                <dt className="font-bold text-slate-700">最終更新日</dt>
                <dd>{updatedAt}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-bold text-slate-700">適用日</dt>
                <dd>{effectiveAt}</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      {sections.length > 0 && (
        <div className="border-b border-slate-200 bg-white px-5 py-4 lg:hidden">
          <details className="mx-auto max-w-3xl">
            <summary className="min-h-10 cursor-pointer py-2 text-sm font-bold text-slate-800">
              目次を開く
            </summary>
            <nav aria-label={`${title}の目次`} className="pb-3 pt-2">
              <PolicyNavigation sections={sections} />
            </nav>
          </details>
        </div>
      )}

      <div
        id="policy-main"
        className="mx-auto grid max-w-6xl items-start gap-12 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16"
      >
        {sections.length > 0 && (
          <aside className="sticky top-6 hidden lg:block">
            <p className="mb-4 text-xs font-black text-slate-900">目次</p>
            <nav aria-label={`${title}の目次`}>
              <PolicyNavigation sections={sections} />
            </nav>
          </aside>
        )}

        <article
          className={`min-w-0 max-w-3xl ${
            sections.length === 0 ? "lg:col-start-2" : ""
          }`}
        >
          <div className="policy-content">{children}</div>

          <footer className="mt-12 border-t border-slate-300 py-8">
            <p className="text-sm font-bold text-slate-800">関連する方針</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <Link
                href="/terms"
                className="text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900"
              >
                利用規約
              </Link>
              <Link
                href="/privacy"
                className="text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900"
              >
                プライバシーポリシー
              </Link>
              <Link
                href="/copyright"
                className="text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900"
              >
                著作権・通報について
              </Link>
            </div>
          </footer>
        </article>
      </div>
    </main>
  );
};
