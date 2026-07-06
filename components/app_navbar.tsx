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
  // {
  //   href: "/list",
  //   label: "クイズ一覧",
  //   icon: ListMusic,
  // },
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
        className="sticky rounded-2xl max-w-7xl mx-auto justify-center top-3 z-50 border-b border-slate-200/70 bg-white shadow-sm shadow-slate-900/5 dark:border-zinc-800/80 dark:bg-zinc-950/75 dark:shadow-black/20"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex h-[68px] items-center justify-between px-2 sm:px-4">
          <Link href="/list" className="flex items-center gap-3">
            <img
              src="/logos/quiz-home_icon.png"
              alt="クイズホーム"
              className="h-10 w-10"
              onError={(e) => {
                e.currentTarget.style.visibility = "none";
              }}
            />
            <div>
              {/* <p className="hidden sm:inline text-lg sm:text-2xl font-black tracking-tight text-slate-800 dark:text-zinc-100">
                クイズホーム
              </p> */}
            </div>
          </Link>

          <nav className="items-center gap-1 flex">
            <button
              type="button"
              onClick={handleQuickStartClick}
              className="flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-4 text-[12px] font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 cursor-pointer"
            >
              <Shuffle className="h-3 w-3 sm:h-4 sm:w-4" />
              クイックスタート
            </button>

            {navItems.map((item) => {
              const isActive =
                item.href === "/list"
                  ? pathname === "/" || pathname === "/list"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-xl px-2 py-4 font-bold transition ${
                    isActive
                      ? "text-[12px] md:text-lg text-slate-800 dark:text-zinc-900 dark:shadow-none"
                      : "text-[10px] md:text-sm text-slate-500 hover:bg-slate-100 dark:text-zinc-300"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* <ThemeToggle /> */}

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-1 rounded-xl px-2 py-4 text-[10px] font-bold text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
              >
                <LogOut className="h-3 w-3 sm:h-4 sm:w-4" />
                ログアウト
              </button>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-cyan-600 ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">ログイン</span>
              </Link>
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
