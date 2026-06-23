import Link from "next/link";

export const SiteFooter = () => {
  return (
    <footer className="border-t border-white/10 bg-slate-950 px-4 py-6 text-center text-xs text-slate-500">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <span>© 2026 Mudai</span>
        <Link href="/terms" className="hover:text-slate-300">
          利用規約
        </Link>
        <Link href="/privacy" className="hover:text-slate-300">
          プライバシーポリシー
        </Link>
        <Link href="/copyright" className="hover:text-slate-300">
          著作権・通報について
        </Link>
      </div>
    </footer>
  );
};
