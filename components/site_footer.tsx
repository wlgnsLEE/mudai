import Link from "next/link";

export const SiteFooter = () => {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 px-4 py-6 text-center text-xs text-slate-600">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <span>© 2026 Quiz Home</span>
        <Link href="/terms" className="hover:text-sky-700">
          利用規約
        </Link>
        <Link href="/privacy" className="hover:text-sky-700">
          プライバシーポリシー
        </Link>
        <Link href="/copyright" className="hover:text-sky-700">
          著作権・通報について
        </Link>
      </div>
    </footer>
  );
};
