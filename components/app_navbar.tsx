"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Bell, BookOpen, LogIn, LogOut, Plus } from "lucide-react";
import type { User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";
import { CustomAlert } from "@/components/custom_alert";
import { NotificationPanel } from "@/components/notification_panel";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";

const navItems = [
  // {
  //   href: "/list",
  //   label: "クイズ一覧",
  //   icon: ListMusic,
  // },
  {
    href: "/create",
    label: "クイズ作成",
    icon: Plus,
  },
  {
    href: "/my-quizzes",
    label: "マイクイズ",
    icon: BookOpen,
  },
];

export function AppNavbar() {
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const {
    announcements,
    announcementUnreadCount,
    announcementHasMore,
    isAnnouncementLoading,
    isAnnouncementValidating,
    announcementError,
    notifications,
    notificationUnreadCount,
    notificationHasMore,
    isNotificationLoading,
    isNotificationValidating,
    notificationError,
    unreadCount,
    markAnnouncementRead,
    markAllAnnouncementsRead,
    loadMoreAnnouncements,
    markNotificationRead,
    markAllNotificationsRead,
    loadMoreNotifications,
  } = useNotifications({
    userId: user?.id ?? null,
    accessToken,
  });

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
    const initUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      setUser(session?.user ?? null);
      setAccessToken(session?.access_token ?? null);
    };

    initUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAccessToken(session?.access_token ?? null);

      if (!session) {
        setIsNotificationOpen(false);
      }
    });

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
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

    setIsNotificationOpen(false);
    setAlertConfig({
      isOpen: true,
      title: "ログアウト完了",
      message: "ログアウトしました！",
      type: "success",
    });
  };

  return (
    <>
      <motion.header
        className="relative top-0 z-50 bg-white dark:border-zinc-800/80 dark:bg-zinc-950/75 dark:shadow-black/20"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex h-[40px] sm:h-[55px] items-center justify-between">
          <Link
            href="/?resetFilters=1"
            className="flex items-center gap-3 transition-transform duration-300 ease-in-out hover:scale-110"
          >
            <Image
              src="/logos/quiz-home_icon.png"
              alt="Quiz Home"
              width={64}
              height={64}
              className="w-12 h-12 sm:w-15 sm:h-15"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div>
              {/* <p className="hidden sm:inline text-lg sm:text-2xl font-black tracking-tight text-slate-800 dark:text-zinc-100">
                Quiz Home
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
                    className={`group flex items-center overflow-hidden sm:gap-2 px-4 sm:px-6 xl:px-2 py-4 h-full font-medium transition-all border-l ${
                      isActive
                        ? "text-xs sm:text-sm text-slate-700 dark:text-zinc-900 dark:shadow-none"
                        : "text-xs sm:text-sm text-slate-600 hover:bg-slate-100 dark:text-zinc-300"
                    }`}
                  >
                    <Icon className="w-4 h-4 ease-in-out transition-transform duration-500  xl:group-hover:translate-x-[3.0em] xl:group-hover:scale-140" />
                    <span className="hidden xl:inline xl:ml-[0.3em] transition-all duration-300 ease-in-out sm:group-hover:translate-y-[5em]">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center h-full">
              {user ? (
                <>
                  <div ref={menuRef} className="relative h-full">
                    <button
                      type="button"
                      aria-label="お知らせ"
                      aria-expanded={isNotificationOpen}
                      aria-controls="notification-panel"
                      onClick={() => setIsNotificationOpen((prev) => !prev)}
                      className="group relative overflow-hidden flex h-full w-full sm:gap-2 px-4 sm:px-6 xl:px-2 py-4 font-medium text-xs sm:text-sm items-center justify-center border-l text-slate-600 transition hover:bg-slate-100 cursor-pointer"
                    >
                      <Bell className="w-4 h-4 ease-in-out transition-transform duration-500  xl:group-hover:translate-x-[2.5em] xl:group-hover:scale-140" />
                      {unreadCount > 0 && (
                        <span className="absolute right-1 top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white">
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                      <span className="hidden xl:inline xl:ml-[0.3em] transition-all duration-300 ease-in-out xl:group-hover:translate-y-[5em]">
                        お知らせ
                      </span>
                    </button>

                    {isNotificationOpen && (
                      <NotificationPanel
                        accessToken={accessToken}
                        announcements={announcements}
                        announcementUnreadCount={announcementUnreadCount}
                        announcementHasMore={announcementHasMore}
                        isAnnouncementLoading={isAnnouncementLoading}
                        isAnnouncementValidating={isAnnouncementValidating}
                        announcementError={announcementError}
                        notifications={notifications}
                        notificationUnreadCount={notificationUnreadCount}
                        notificationHasMore={notificationHasMore}
                        isNotificationLoading={isNotificationLoading}
                        isNotificationValidating={isNotificationValidating}
                        notificationError={notificationError}
                        onMarkAnnouncementRead={markAnnouncementRead}
                        onMarkAllAnnouncementsRead={markAllAnnouncementsRead}
                        onLoadMoreAnnouncements={loadMoreAnnouncements}
                        onMarkNotificationRead={markNotificationRead}
                        onMarkAllNotificationsRead={markAllNotificationsRead}
                        onLoadMoreNotifications={loadMoreNotifications}
                        onClose={() => setIsNotificationOpen(false)}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="group flex relative items-center overflow-hidden sm:gap-1 px-4 sm:px-6 xl:px-2 py-4 text-xs sm:text-sm font-medium text-white xl:text-red-500 bg-red-500 xl:bg-white border-l h-full transition cursor-pointer"
                  >
                    <span className="hidden xl:inline absolute inset-x-0 top-0 h-0 bg-red-500 transition-all duration-300 ease-in-out group-hover:h-full" />
                    <LogOut className="h-4 w-4 ease-in-out transition-transform duration-500 xl:group-hover:translate-x-[3.0em] xl:group-hover:text-white xl:group-hover:scale-140 xl:group-hover:stroke-2" />
                    <span className="hidden xl:inline ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                      ログアウト
                    </span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="group flex relative items-center overflow-hidden items-center bg-slate-900 px-4 sm:px-6 xl:px-4 py-2.5 sm:gap-1 text-xs sm:text-sm font-medium text-white border-l h-full transition dark:text-zinc-200 dark:ring-zinc-700"
                >
                  <span className="hidden xl:inline absolute inset-x-0 top-0 h-0 bg-white transition-all duration-300 ease-in-out group-hover:h-full" />
                  <LogIn className="h-4 w-4 ease-in-out transition-transform duration-500 xl:group-hover:translate-x-[2.5em] xl:group-hover:text-slate-700 xl:group-hover:scale-140 xl:group-hover:stroke-2" />
                  <span className="hidden xl:inline xl:ml-[0.3em] transition-all duration-300 ease-in-out xl:group-hover:translate-y-[5em]">
                    ログイン
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.header>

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
