"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  ChevronDown,
  ListMusic,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Shuffle,
  UserRound,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";
import { CustomAlert } from "@/components/custom_alert";
import NicknameModal from "@/components/nickname_modal";
import { ThemeToggle } from "@/components/theme_toggle";

type UserProfile = {
  id: string;
  nickname: string | null;
  is_initial_setup: boolean;
};

type AppUser = User & {
  profile: UserProfile | null;
};

type AppNavbarProps = {
  onQuickStartClick?: () => void;
};

const navItems = [
  {
    href: "/list",
    label: "クイズ一覧",
    icon: ListMusic,
  },
  {
    href: "/create",
    label: "クイズ作成",
    icon: PlusCircle,
  },
  {
    href: "/my-quizzes",
    label: "マイクイズ",
    icon: BookOpen,
  },
];

export function AppNavbar({ onQuickStartClick }: AppNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<AppUser | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showNicknameModal, setShowNicknameModal] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "success" as "success" | "error" | "info",
  });

  const closeAlert = () => {
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  };

  useEffect(() => {
    const fetchAndSetProfile = async (sessionUser: User | null | undefined) => {
      if (!sessionUser) {
        setUser(null);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, nickname, is_initial_setup")
        .eq("id", sessionUser.id)
        .single<UserProfile>();

      setUser({ ...sessionUser, profile });

      if (profile && !profile.is_initial_setup) {
        setShowNicknameModal(true);
      }
    };

    const initProfile = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      fetchAndSetProfile(session?.user);
    };

    initProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      fetchAndSetProfile(session?.user);
    });

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      subscription.unsubscribe();
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();

    setIsMenuOpen(false);
    setAlertConfig({
      isOpen: true,
      title: "ログアウト完了",
      message: "ログアウトしました！",
      type: "success",
    });
  };

  const handleQuickStartClick = () => {
    setIsMenuOpen(false);

    if (onQuickStartClick) {
      onQuickStartClick();
      return;
    }

    router.push("/list?quickstart=1");
  };

  const handleNicknameComplete = (newNickname: string) => {
    setUser((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        profile: {
          id: prev.id,
          nickname: newNickname,
          is_initial_setup: true,
        },
      };
    });

    setShowNicknameModal(false);
  };

  return (
    <>
      <motion.header
        className="sticky top-0 z-50 border-b border-white/70 bg-white/85 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/85"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/list" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg dark:from-zinc-700 dark:to-zinc-800">
              <ListMusic className="h-5 w-5 text-white" />
            </div>

            <div>
              <p className="text-xl font-black tracking-tight text-slate-800 dark:text-zinc-100">
                Mudai
              </p>
              <p className="hidden text-xs font-bold text-slate-400 sm:block">
                Quiz Platform
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/list"
                  ? pathname === "/" || pathname === "/list"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${
                    isActive
                      ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20 dark:bg-zinc-100 dark:text-zinc-900 dark:shadow-none"
                      : "text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleQuickStartClick}
              className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Shuffle className="h-4 w-4" />
              クイックスタート
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {/* <ThemeToggle /> */}

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-bold text-slate-700 shadow-lg ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700"
                >
                  <Menu className="h-5 w-5 lg:hidden" />
                  <UserRound className="hidden h-4 w-4 sm:block" />
                  <span className="hidden max-w-24 truncate sm:block">
                    {user.profile?.nickname || "User"}
                  </span>
                  <ChevronDown
                    className={`hidden h-4 w-4 transition sm:block ${
                      isMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isMenuOpen && (
                    <motion.div
                      className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-slate-200 dark:bg-zinc-800 dark:ring-zinc-700"
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                    >
                      <div className="px-3 py-2 text-xs font-bold text-slate-400 sm:hidden">
                        {user.profile?.nickname || "User"}
                      </div>

                      <div className="my-1 border-t border-slate-100 dark:border-zinc-700 lg:hidden" />

                      <div className="space-y-1 lg:hidden">
                        {navItems.map((item) => {
                          const Icon = item.icon;

                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setIsMenuOpen(false)}
                              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:text-zinc-100 dark:hover:bg-zinc-700"
                            >
                              <Icon className="h-4 w-4 text-slate-400" />
                              {item.label}
                            </Link>
                          );
                        })}

                        <button
                          type="button"
                          onClick={handleQuickStartClick}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:text-zinc-100 dark:hover:bg-zinc-700"
                        >
                          <Shuffle className="h-4 w-4 text-slate-400" />
                          クイックスタート
                        </button>
                      </div>

                      <div className="my-1 border-t border-slate-100 dark:border-zinc-700" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <LogOut className="h-4 w-4" />
                        ログアウト
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="relative flex items-center gap-2" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-lg ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700 lg:hidden"
                  aria-label="メニュー"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <Link
                  href="/login"
                  className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-cyan-600 shadow-lg ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700"
                >
                  <LogIn className="h-4 w-4" />
                  <span className="hidden sm:inline">ログイン</span>
                </Link>

                <AnimatePresence>
                  {isMenuOpen && (
                    <motion.div
                      className="absolute right-0 top-full mt-3 w-56 overflow-hidden rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-slate-200 dark:bg-zinc-800 dark:ring-zinc-700 lg:hidden"
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                    >
                      {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:text-zinc-100 dark:hover:bg-zinc-700"
                          >
                            <Icon className="h-4 w-4 text-slate-400" />
                            {item.label}
                          </Link>
                        );
                      })}

                      <button
                        type="button"
                        onClick={handleQuickStartClick}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:text-zinc-100 dark:hover:bg-zinc-700"
                      >
                        <Shuffle className="h-4 w-4 text-slate-400" />
                        クイックスタート
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </motion.header>

      {user && (
        <NicknameModal
          isOpen={showNicknameModal}
          userId={user.id}
          onComplete={handleNicknameComplete}
        />
      )}

      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </>
  );
}
