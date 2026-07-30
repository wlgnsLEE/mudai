"use client";

import { useState } from "react";
import { Megaphone, Pin, Send, Trash2 } from "lucide-react";
import useSWR from "swr";

import {
  buildAnnouncementListPath,
  createSiteAnnouncement,
  deleteSiteAnnouncement,
  getAnnouncementListFromPath,
} from "@/lib/api/notifications";

type AdminAnnouncementsPanelProps = {
  accessToken: string | null;
};

export const AdminAnnouncementsPanel = ({
  accessToken,
}: AdminAnnouncementsPanelProps) => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const announcementPath = buildAnnouncementListPath({ limit: 10 });
  const { data, error, isLoading, mutate } = useSWR(
    accessToken ? [announcementPath, accessToken] : null,
    ([path, token]) => getAnnouncementListFromPath(path, token),
  );

  const normalizedTitle = title.trim();
  const normalizedBody = body.trim();
  const canSubmit =
    Boolean(accessToken) &&
    normalizedTitle.length > 0 &&
    normalizedBody.length > 0 &&
    !isSubmitting;

  const handleSubmit = async () => {
    if (!accessToken || !canSubmit) return;

    try {
      setIsSubmitting(true);
      setMessage("");

      await createSiteAnnouncement(
        {
          title: normalizedTitle,
          body: normalizedBody,
          is_pinned: isPinned,
        },
        accessToken,
      );

      setTitle("");
      setBody("");
      setIsPinned(false);
      setMessage("全体のお知らせを公開しました。");
      await mutate();
    } catch (submitError) {
      console.error("admin announcement create error:", submitError);
      setMessage("全体のお知らせの公開に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (announcementId: number) => {
    if (!accessToken) return;
    if (!window.confirm("このお知らせを削除しますか？")) return;

    try {
      setDeletingId(announcementId);
      setMessage("");
      await deleteSiteAnnouncement(announcementId, accessToken);
      setMessage("お知らせを削除しました。");
      await mutate();
    } catch (deleteError) {
      console.error("admin announcement delete error:", deleteError);
      setMessage("お知らせの削除に失敗しました。");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section aria-labelledby="site-announcements-title">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-black text-sky-700">ANNOUNCEMENTS</p>
        <h2
          id="site-announcements-title"
          className="mt-1 text-xl font-black text-slate-900"
        >
          全体のお知らせ
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          すべてのログインユーザーに表示するお知らせを公開します。
        </p>
      </div>

      <div className="grid gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
        <div>
          <div className="grid gap-5">
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">
                タイトル
              </span>
              <input
                value={title}
                maxLength={120}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="お知らせのタイトル"
                className="h-11 w-full border border-slate-300 bg-white px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
              <span className="mt-1 block text-right text-xs text-slate-400">
                {title.length}/120
              </span>
            </label>

            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">
                内容
              </span>
              <textarea
                value={body}
                maxLength={2000}
                rows={8}
                onChange={(event) => setBody(event.target.value)}
                placeholder="ユーザーに伝える内容を入力してください"
                className="w-full resize-y border border-slate-300 bg-white px-3 py-3 text-sm leading-6 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
              <span className="mt-1 block text-right text-xs text-slate-400">
                {body.length}/2000
              </span>
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(event) => setIsPinned(event.target.checked)}
                className="size-4 accent-sky-600"
              />
              <span className="flex items-center gap-1.5">
                <Pin className="size-4" aria-hidden />
                お知らせの上部に固定する
              </span>
            </label>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => void handleSubmit()}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 bg-slate-900 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send className="size-4" aria-hidden />
              {isSubmitting ? "公開中..." : "公開する"}
            </button>
          </div>

          {message && (
            <p className="mt-4 border-l-2 border-sky-500 bg-sky-50 px-3 py-2 text-sm font-semibold text-slate-700">
              {message}
            </p>
          )}
        </div>

        <div className="border-t border-slate-300 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="flex items-center gap-2">
            <Megaphone className="size-5 text-sky-700" aria-hidden />
            <h3 className="text-base font-black text-slate-900">
              最近のお知らせ
            </h3>
          </div>

          {error ? (
            <p className="py-8 text-sm text-rose-600">
              お知らせを読み込めませんでした。
            </p>
          ) : isLoading ? (
            <p className="py-8 text-sm text-slate-500">読み込み中...</p>
          ) : !data?.data.length ? (
            <p className="py-8 text-sm text-slate-500">
              まだお知らせはありません。
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {data.data.map((announcement) => (
                <article key={announcement.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {announcement.is_pinned && (
                        <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
                          <Pin className="size-3 fill-current" aria-hidden />
                          固定
                        </span>
                      )}
                      <h4 className="break-words text-sm font-bold text-slate-800">
                        {announcement.title}
                      </h4>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <time className="text-[10px] text-slate-400">
                        {new Date(
                          announcement.created_at,
                        ).toLocaleDateString("ja-JP")}
                      </time>
                      <button
                        type="button"
                        disabled={deletingId === announcement.id}
                        onClick={() => void handleDelete(announcement.id)}
                        className="flex size-8 cursor-pointer items-center justify-center text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-wait disabled:opacity-40"
                        aria-label={`${announcement.title}を削除`}
                        title="削除"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">
                    {announcement.body}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
