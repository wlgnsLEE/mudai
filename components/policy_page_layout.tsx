import Link from "next/link";

type PolicyPageLayoutProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export const PolicyPageLayout = ({
  title,
  description,
  children,
}: PolicyPageLayoutProps) => {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <article className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-8">
        <Link
          href="/list"
          className="text-sm font-bold text-sky-300 hover:text-sky-200"
        >
          ← クイズホームに戻る
        </Link>

        <header className="mt-8 border-b border-white/10 pb-6">
          <h1 className="text-3xl font-black">{title}</h1>
          <p className="mt-3 text-sm leading-7 text-slate-300">{description}</p>
          <p className="mt-4 text-xs text-slate-500">
            最終更新日: 2026年6月22日
          </p>
        </header>

        <div className="policy-content mt-8 space-y-8 text-sm leading-7 text-slate-200">
          {children}
        </div>
      </article>
    </main>
  );
};
