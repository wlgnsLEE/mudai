"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  ChevronDown,
  ListMusic,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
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

export function AppNavbar() {
  const pathname = usePathname();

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
        className="sticky top-0 z-50 border-b border-slate-200 bg-white dark:border-zinc-800/80 dark:bg-zinc-950/75 dark:shadow-black/20"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex h-[45px] sm:h-[65px] items-center justify-between pl-2 sm:pl-4">
          <Link
            href="/list"
            className="flex items-center gap-3 transition-transform duration-300 ease-in-out hover:scale-110"
          >
            <img
              src="/logos/quiz-home_icon.png"
              alt="クイズホーム"
              className="w-12 h-12 sm:w-16 sm:h-16"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div>
              {/* <p className="hidden sm:inline text-lg sm:text-2xl font-black tracking-tight text-slate-800 dark:text-zinc-100">
                クイズホーム
              </p> */}
            </div>
          </Link>
          <div className="ml-auto flex h-full items-center">
            <nav className="items-center h-full flex">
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
                    className={`group flex items-center overflow-hidden sm:gap-2 px-2 py-4 h-full font-bold transition-all border-l ${
                      isActive
                        ? "text-xs sm:text-sm text-slate-700 dark:text-zinc-900 dark:shadow-none"
                        : "text-xs sm:text-sm text-slate-500 hover:bg-slate-100 dark:text-zinc-300"
                    }`}
                  >
                    <Icon className="hidden sm:inline w-4 h-4 ease-in-out transition-transform duration-500  group-hover:translate-x-[3.0em] group-hover:scale-140" />
                    <span className="sm:ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center h-full gap-2">
              {/* <ThemeToggle /> */}

              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="group flex relative items-center overflow-hidden w-full items-center sm:gap-1 px-2 py-4 text-xs sm:text-sm font-bold text-red-500 border-l h-full transition cursor-pointer"
                >
                  <span className="absolute inset-x-0 top-0 h-0 bg-red-500 transition-all duration-300 ease-in-out group-hover:h-full" />
                  <LogOut className="h-4 w-4 ease-in-out transition-transform duration-500 group-hover:translate-x-[3.0em] group-hover:text-white group-hover:scale-140 group-hover:stroke-3" />
                  <span className="ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                    ログアウト
                  </span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="group flex relative items-center overflow-hidden items-center bg-slate-900 px-4 py-2.5 sm:gap-1 text-xs sm:text-sm font-bold text-white border-l h-full transition dark:text-zinc-200 dark:ring-zinc-700"
                >
                  <span className="absolute inset-x-0 top-0 h-0 bg-white transition-all duration-300 ease-in-out group-hover:h-full" />
                  <LogIn className="h-4 w-4 ease-in-out transition-transform duration-500 group-hover:translate-x-[2.5em] group-hover:text-slate-700 group-hover:scale-140 group-hover:stroke-2" />
                  <span className="ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                    ログイン
                  </span>
                </Link>
              )}
            </div>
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
