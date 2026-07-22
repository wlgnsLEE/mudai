import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { searchMusic } from "@/lib/api/search";
import type { Question, Quiz, YoutubeTrack } from "@/types/api";
import type {
  QuickStartDuration,
  QuickStartQuestionCount,
  QuickStartQuizType,
  ShowQuizListAlert,
} from "../types";

type UseQuickStartQuizParams = {
  showAlert: ShowQuizListAlert;
};

export const useQuickStartQuiz = ({ showAlert }: UseQuickStartQuizParams) => {
  const router = useRouter();

  const seenIdsRef = useRef<Set<string>>(new Set());

  const [isQuickStartOpen, setIsQuickStartOpen] = useState(false);
  const [qsArtist, setQsArtist] = useState("");
  const [qsCount, setQsCount] = useState<QuickStartQuestionCount>(10);
  const [qsType, setQsType] = useState<QuickStartQuizType>("intro");
  const [qsDuration, setQsDuration] = useState<QuickStartDuration>(3);

  const [isFetching, setIsFetching] = useState(false);
  const [qsArtistOfficialName, setQsArtistOfficialName] = useState("");
  const [qsArtistThumbnailUrl, setQsArtistThumbnailUrl] = useState("");
  const [qsTracks, setQsTracks] = useState<YoutubeTrack[]>([]);

  const openQuickStart = useCallback(() => {
    setIsQuickStartOpen(true);
  }, []);

  const closeQuickStart = useCallback(() => {
    setIsQuickStartOpen(false);
  }, []);

  const resetQuickStartTracks = useCallback(() => {
    setQsTracks([]);
    setQsArtistOfficialName("");
    setQsArtistThumbnailUrl("");
  }, []);

  const fetchYouTubeTracks = useCallback(
    async (
      artist: string,
      targetCount: number,
      isRefill: boolean | string = false,
    ) => {
      setIsFetching(true);

      const isRefillMode = Boolean(isRefill);
      let timeoutId: number | undefined;

      try {
        if (!isRefillMode) {
          seenIdsRef.current.clear();
        }

        const controller = new AbortController();

        // 백엔드 검색이 너무 오래 걸리면 UX가 멈추지 않도록 30초에서 중단한다.
        timeoutId = window.setTimeout(() => {
          controller.abort();
        }, 30000);

        const data = await searchMusic({
          artist,
          limit: 80,
          signal: controller.signal,
        });

        if (data.status === "success" && data.tracks.length > 0) {
          if (!isRefillMode) {
            setQsArtistOfficialName(data.artist?.name ?? artist);
            setQsArtistThumbnailUrl(data.artist?.thumbnail_url ?? "");
          }

          const newUniqueTracks = data.tracks.filter((track) => {
            const videoId = track.id.videoId;

            if (!videoId) {
              return false;
            }

            if (seenIdsRef.current.has(videoId)) {
              return false;
            }

            seenIdsRef.current.add(videoId);
            return true;
          });

          if (isRefillMode) {
            setQsTracks((prevTracks) => {
              const neededCount = targetCount + 20 - prevTracks.length;
              const finalTracks = newUniqueTracks.slice(0, neededCount);

              return [...prevTracks, ...finalTracks];
            });

            return;
          }

          const finalTracks = newUniqueTracks.slice(0, targetCount + 20);
          setQsTracks(finalTracks);
          return;
        }

        showAlert(
          "検索結果が見つかりませんでした。",
          "該当するアーティストの曲が見つかりませんでした。",
          "error",
        );
      } catch (error) {
        console.error("백엔드 검색 에러:", error);

        if (error instanceof DOMException && error.name === "AbortError") {
          showAlert(
            "検索に時間がかかっています。",
            "通信がタイムアウトしました。もう一度お試しください。",
            "error",
          );
          return;
        }

        if (error instanceof ApiError && error.status === 504) {
          showAlert(
            "検索に時間がかかっています。",
            "少し時間を置いてからもう一度お試しください。",
            "error",
          );
          return;
        }

        if (error instanceof ApiError && error.status === 502) {
          showAlert(
            "検索に失敗しました。",
            "YouTube Musicから曲情報を取得できませんでした。",
            "error",
          );
          return;
        }

        showAlert(
          "エラー",
          "サーバとの通信中にエラーが発生しました。",
          "error",
        );
      } finally {
        if (timeoutId !== undefined) {
          window.clearTimeout(timeoutId);
        }

        setIsFetching(false);
      }
    },
    [showAlert],
  );

  const searchQuickStartTracks = useCallback(() => {
    if (!qsArtist.trim()) {
      showAlert("入力エラー", "アーティスト名を入力してください！", "error");
      return;
    }

    fetchYouTubeTracks(qsArtist, qsCount);
  }, [fetchYouTubeTracks, qsArtist, qsCount, showAlert]);

  const handleStartQuickQuiz = useCallback(() => {
    setIsFetching(true);

    try {
      const quickQuizData: Quiz & {
        questionCount: number;
        timeLimit: number;
      } = {
        id: 0,
        public_id: "0000000000000000",
        title: `⚡ クイック: ${qsArtist}`,
        type: "動画",
        user_id: null,
        tags: [],
        plays: 0,
        description: `自動生成 (${
          qsType === "intro" ? "イントロ" : "ランダム"
        }, ${qsDuration}秒)`,
        thumbnail_url: null,
        is_public: false,
        timeLimit: 0,
        questionCount: qsCount,
      };

      const quickQuestions: Question[] = qsTracks.map((track, index) => {
        const startTime =
          qsType === "intro" ? 0 : Math.floor(Math.random() * 90) + 30;

        return {
          id: index,
          quiz_id: null,
          youtube_url: `https://www.youtube.com/watch?v=${track.id.videoId}`,
          start_time: startTime,
          end_time: startTime + qsDuration,
          answer: track.snippet.title,
          alt_answers: track.alt_answers,
          image_text: "🎵 曲のタイトルを当ててください！",
          hint: null,
          answer_image: null,
        };
      });

      sessionStorage.setItem("quickStartQuiz", JSON.stringify(quickQuizData));
      sessionStorage.setItem(
        "quickStartQuestions",
        JSON.stringify(quickQuestions),
      );

      router.push("/quiz?mode=quickstart");
    } catch (error) {
      console.error("퀴즈 생성 에러:", error);

      showAlert(
        "クイズ作成エラー",
        "クイズの作成中にエラーが発生しました。",
        "error",
      );
    } finally {
      setIsFetching(false);
    }
  }, [qsArtist, qsCount, qsDuration, qsTracks, qsType, router, showAlert]);

  return {
    isQuickStartOpen,
    qsArtist,
    qsCount,
    qsType,
    qsDuration,
    qsTracks,
    isFetching,
    qsArtistOfficialName,
    qsArtistThumbnailUrl,

    openQuickStart,
    closeQuickStart,
    setQsArtist,
    setQsCount,
    setQsType,
    setQsDuration,
    searchQuickStartTracks,
    handleStartQuickQuiz,
    resetQuickStartTracks,
  };
};
