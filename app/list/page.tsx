"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase"; // 아까 만든 통신병 가져오기
import { useRouter } from "next/navigation";

// 퀴즈 데이터의 형태를 미리 정의해 두면 에러를 방지할 수 있어
type Quiz = {
  id: number;
  title: string;
  type: string;
  author: string;
  user_id?: string;
  tags: string[];
  plays: number;
  description?: string;
  thumbnail_url?: string;
};

export default function QuizList() {
  const TAG_LIST = ["게임", "방송", "만화", "상식", "인물", "스포츠", "병맛"]; // 태그 목록

  // 가짜 배열 대신, DB에서 가져올 데이터를 담을 빈 바구니(State)
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [isTagMenuOpen, setIsTagMenuOpen] = useState(false); // 태그 메뉴 열림/닫힘 상태
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isQuickStartOpen, setIsQuickStartOpen] = useState(false);
  const [qsArtist, setQsArtist] = useState("");
  const [qsCount, setQsCount] = useState<number>(10);
  const [qsType, setQsType] = useState<string>("intro"); // "intro" | "random"
  const [qsDuration, setQsDuration] = useState<number>(3); // 초 단위
  const [qsTimeLimit, setQsTimeLimit] = useState<number>(0); // 문제당 제한 시간 (0: 무제한)

  const [isFetching, setIsFetching] = useState(false);
  const [qsTracks, setQsTracks] = useState<any[]>([]); // 검색된 곡 리스트
  const [isReviewOpen, setIsReviewOpen] = useState(false); // 리스트 확인창 열림 여부
  const [nextPageToken, setNextPageToken] = useState(""); // 추가 검색을 위한 토큰

  const filterMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // 마우스를 클릭했을 때 실행될 함수
    const handleClickOutside = (event: MouseEvent) => {
      // 레이더(filterMenuRef)가 켜져 있고, 클릭한 곳이 레이더 영역 바깥이라면?
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setIsCategoryMenuOpen(false); // 타입 메뉴 닫기
        setIsTagMenuOpen(false); // 태그 메뉴 닫기
      }
    };

    // 화면 전체에 클릭 감지기 달아두기
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      // 컴포넌트가 꺼질 때는 감지기 떼기 (메모리 정리)
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // 화면이 처음 렌더링될 때 딱 한 번 실행되는 함수
  useEffect(() => {
    const fetchQuizzes = async () => {
      // Supabase야, 'quizzes' 테이블에서 모든 데이터('*')를 가져와줘!
      const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .order("id", { ascending: false }); // 최신순으로 정렬

      if (error) {
        console.error("데이터 로딩 에러:", error);
      } else if (data) {
        setQuizzes(data); // 가져온 진짜 데이터를 바구니에 쏙 담기
      }
      setIsLoading(false); // 로딩 끝!
    };

    fetchQuizzes();
  }, []);

  // const fetchYouTubeTracks = async (
  //   artist: string,
  //   count: number,
  //   pageToken: string = "",
  // ) => {
  //   setIsFetching(true);
  //   try {
  //     const API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
  //     if (!API_KEY) {
  //       alert("API 키가 설정되지 않았습니다.");
  //       return;
  //     }

  //     // 검색어: 가수명 + 공식(公式) or 뮤비(MV)
  //     // const query = encodeURIComponent(
  //     //   `${artist} (公式 OR MV OR official audio)`,
  //     // );

  //     // 검색어 쿼리, 추후에 튜닝 필요할 수도 있음
  //     let searchKeyword = "";
  //     if (qsType === "intro") {
  //       searchKeyword = `${artist} "official audio" OR "topic"`; // 인트로 퀴즈용 (음원 위주)
  //     } else {
  //       searchKeyword = `${artist} (公式 OR MV OR official audio)`; // 랜덤 구간용 (뮤비 섞여도 OK)
  //     }
  //     const query = encodeURIComponent(searchKeyword);

  //     // videoCategoryId=10 (음악 카테고리)
  //     const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${count}&q=${query}&type=video&videoCategoryId=10&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`;

  //     const response = await fetch(url);
  //     const data = await response.json();

  //     if (data.items) {
  //       if (pageToken) {
  //         // 추가 검색일 경우 기존 리스트에 합치기 (중복 제거)
  //         const newItems = data.items.filter(
  //           (newItem: any) =>
  //             !qsTracks.some((t) => t.id.videoId === newItem.id.videoId),
  //         );
  //         setQsTracks((prev) => [...prev, ...newItems]);
  //       } else {
  //         // 첫 검색일 경우
  //         setQsTracks(data.items);
  //         // setIsQuickStartOpen(false); // 설정창 닫고
  //         // setIsReviewOpen(true); // 리뷰창 열기!
  //       }
  //       setNextPageToken(data.nextPageToken || "");
  //     }
  //   } catch (error) {
  //     console.error("유튜브 검색 에러:", error);
  //     alert("곡을 검색하는 중 오류가 발생했습니다.");
  //   } finally {
  //     setIsFetching(false);
  //   }
  // };
  // 🚀 유튜브에서 곡 검색하는 함수 (길이 필터 & 금지어 필터 추가!)
  const fetchYouTubeTracks = async (
    artist: string,
    count: number,
    pageToken: string = "",
  ) => {
    setIsFetching(true);
    try {
      const API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
      if (!API_KEY) {
        alert("API 키가 설정되지 않았습니다.");
        return;
      }

      // 1. 검색어 최적화
      let searchKeyword = "";
      if (qsType === "intro") {
        searchKeyword = `${artist} "official audio" OR "topic"`;
      } else {
        searchKeyword = `${artist} (公式 OR MV OR official audio)`;
      }
      const query = encodeURIComponent(searchKeyword);

      // 🚀 수정 1: 깐깐하게 필터링하면 곡이 많이 날아가니까, 일단 유튜브에서 최대치(50개)로 넉넉하게 긁어옴!
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=50&q=${query}&type=video&videoCategoryId=10&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.items && data.items.length > 0) {
        // 🚀 수정 2: 검색된 영상들의 ID만 쏙쏙 뽑아서 배열로 만듦
        const videoIds = data.items
          .map((item: any) => item.id.videoId)
          .join(",");

        // 🚀 수정 3: 영상 길이(Duration)를 알아내기 위해 YouTube API 한 번 더 호출!
        const detailUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,status&id=${videoIds}&key=${API_KEY}`;
        const detailResponse = await fetch(detailUrl);
        const detailData = await detailResponse.json();

        // 길이 정보와 재생 허용 여부를 맵(Map) 형태로 저장
        const durationMap: Record<string, number> = {};
        const allowedMap: Record<string, boolean> = {}; // 👈 새로 추가: 재생 가능한 영상인지 기록

        detailData.items.forEach((item: any) => {
          // 1. 길이 계산
          const match = item.contentDetails.duration.match(
            /PT(\d+H)?(\d+M)?(\d+S)?/,
          );
          const hours = parseInt(match?.[1]) || 0;
          const minutes = parseInt(match?.[2]) || 0;
          const seconds = parseInt(match?.[3]) || 0;
          durationMap[item.id] = hours * 3600 + minutes * 60 + seconds;

          // 🚀 2. 새로 추가: 퍼가기(Embed)가 막혀있거나, 연령 제한(AgeRestricted)이 걸린 영상 필터링!
          const isEmbeddable = item.status?.embeddable !== false;
          const isAgeRestricted =
            item.contentDetails?.contentRating?.ytRating === "ytAgeRestricted";

          allowedMap[item.id] = isEmbeddable && !isAgeRestricted; // 둘 다 통과해야 true!
        });

        const excludeKeywords = [
          "teaser",
          "trailer",
          "interview",
          "making",
          "behind",
          "vlog",
          "티저",
          "트레일러",
          "인터뷰",
          "메이킹",
          "비하인드",
          "live",
          "라이브",
          "reaction",
          "shorts",
          "교차편집",
          "모음",
        ];

        const validItems = data.items.filter((item: any) => {
          const videoId = item.id.videoId;
          const duration = durationMap[videoId] || 0;
          const isAllowed = allowedMap[videoId]; // 👈 새로 추가: 허용된 영상인지 확인
          const title = item.snippet.title.toLowerCase();

          const isValidDuration = duration >= 60 && duration <= 360;
          const hasExcludedKeyword = excludeKeywords.some((kw) =>
            title.includes(kw),
          );

          // 🚀 새로 추가: isAllowed 조건이 참(true)일 때만 통과!
          return isValidDuration && !hasExcludedKeyword && isAllowed;
        });

        // 필터링을 통과한 '진짜 음악'들만 state에 저장
        if (pageToken) {
          const newItems = validItems.filter(
            (newItem: any) =>
              !qsTracks.some((t) => t.id.videoId === newItem.id.videoId),
          );
          // 모자란 개수(count)만큼만 딱 잘라서 추가
          setQsTracks((prev) =>
            [...prev, ...newItems].slice(0, prev.length + count),
          );
        } else {
          // 첫 검색일 때는 요구한 개수(count)만큼만 딱 잘라서 세팅
          setQsTracks(validItems.slice(0, count));
        }
        setNextPageToken(data.nextPageToken || "");
      }
    } catch (error) {
      console.error("유튜브 검색 에러:", error);
      alert("곡을 검색하는 중 오류가 발생했습니다.");
    } finally {
      setIsFetching(false);
    }
  };

  // 🚀 새로 추가: 퀵스타트 퀴즈 시작 공통 함수
  const handleStartQuickQuiz = () => {
    setIsFetching(true);
    try {
      const quickQuizData = {
        title: `⚡ クイック: ${qsArtist}`,
        description: `自動生成 (${qsType === "intro" ? "イントロ" : "ランダム"}, ${qsDuration}秒)`,
        timeLimit: qsTimeLimit,
      };

      const quickQuestions = qsTracks.map((track, index) => {
        const startTime =
          qsType === "intro" ? 0 : Math.floor(Math.random() * 60) + 30;
        return {
          id: index,
          youtube_url: "https://www.youtube.com/watch?v=" + track.id.videoId,
          start_time: startTime,
          end_time: startTime + qsDuration,
          answer: cleanUpTitle(track.snippet.title),
          image_text: "🎵 曲のタイトルを当ててください！",
          hint: qsArtist,
        };
      });

      sessionStorage.setItem("quickStartQuiz", JSON.stringify(quickQuizData));
      sessionStorage.setItem(
        "quickStartQuestions",
        JSON.stringify(quickQuestions),
      );

      router.push(`/quiz?mode=quickstart`);
    } catch (error) {
      console.error("퀴즈 생성 에러:", error);
      alert("クイズの作成中にエラーが発生しました。");
    } finally {
      setIsFetching(false);
    }
  };

  // 유튜브 제목에서 깔끔하게 곡 이름만(정답용) 뽑아내는 함수
  const cleanUpTitle = (rawTitle: string) => {
    // 1. 특수문자 디코딩 (&#39; -> ' 등)
    let text = rawTitle
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&");

    // 2. 일본 뮤비들은 보통 「 」 안에 곡 제목을 넣음. 이게 있으면 이것만 쏙 빼오기!
    const match = text.match(/「(.*?)」/);
    if (match) return match[1];

    // 3. 괄호가 없으면 뒤에 붙은 쓸데없는 말들(Official Video, MV 등) 대충 날리기
    return text
      .replace(/【.*?】|\[.*?\]|\(.*?\)|official|music video|mv|audio/gi, "")
      .trim();
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            クイズ一覧{" "}
          </h1>
          <Link
            href="/"
            className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← ホームへ戻る
          </Link>
        </div>

        {/* 💡 통합 검색 필터 영역 */}
        <div className="mb-8 flex flex-col gap-3">
          <div
            className="flex flex-wrap items-center gap-2"
            ref={filterMenuRef}
          >
            {/* 1. 길어진 검색창 (왼쪽 배치) */}
            <div className="relative flex-1 min-w-[300px]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="タイトル、作成者で検索..."
                className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-2xl px-5 py-3 outline-none transition-all shadow-sm"
              />
              <span className="absolute right-5 top-3.5 text-gray-400">🔍</span>
            </div>

            {/* 💡 2. 카테고리 드롭다운 (가운데 배치) */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsCategoryMenuOpen(!isCategoryMenuOpen);
                  setIsTagMenuOpen(false); // 태그 메뉴는 닫기
                }}
                className={`px-4 py-3 rounded-2xl font-bold border-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  selectedCategory !== "すべて"
                    ? "bg-sky-50 border-sky-200 text-sky-600"
                    : "bg-white border-gray-100 text-gray-500 hover:bg-gray-50"
                }`}
              >
                📁 {selectedCategory === "すべて" ? "タイプ" : selectedCategory}
              </button>

              {/* 카테고리 드롭다운 메뉴 */}
              {isCategoryMenuOpen && (
                <div className="absolute top-14 left-0 z-20 bg-white border-2 border-gray-100 rounded-2xl shadow-lg p-3 w-40 flex flex-col gap-1">
                  {[
                    { label: "すべて (전체)", value: "すべて" },
                    { label: "画像 (일반/이모지)", value: "画像" },
                    { label: "一部表示 (일부)", value: "一部表示" },
                    { label: "音楽 (음악)", value: "音楽" },
                    { label: "動画 (동영상)", value: "動画" },
                  ].map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => {
                        setSelectedCategory(cat.value);
                        setIsCategoryMenuOpen(false); // 선택하면 메뉴 닫기!
                      }}
                      className={`text-left px-4 py-2 text-sm font-bold rounded-xl transition-all ${
                        selectedCategory === cat.value
                          ? "bg-sky-500 text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. 태그 버튼 (오른쪽 배치) */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsTagMenuOpen(!isTagMenuOpen);
                  setIsCategoryMenuOpen(false); // 카테고리 메뉴는 닫기
                }}
                className={`px-4 py-3 rounded-2xl font-bold border-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  selectedFilterTags.length > 0
                    ? "bg-sky-50 border-sky-200 text-sky-600"
                    : "bg-white border-gray-100 text-gray-500 hover:bg-gray-50"
                }`}
              >
                🏷️ タグ{" "}
                {selectedFilterTags.length > 0 && (
                  <span className="text-xs bg-sky-500 text-white px-2 py-0.5 rounded-full">
                    {selectedFilterTags.length}
                  </span>
                )}
              </button>

              {/* 태그 드롭다운 메뉴 (기존 코드와 동일) */}
              {isTagMenuOpen && (
                <div className="absolute top-14 right-0 z-10 bg-white border-2 border-gray-100 rounded-2xl shadow-lg p-5 w-72 flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedFilterTags([])}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 ${
                      selectedFilterTags.length === 0
                        ? "bg-gray-800 border-gray-800 text-white"
                        : "bg-white border-gray-200 text-gray-500"
                    }`}
                  >
                    すべて
                  </button>
                  {TAG_LIST.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        if (selectedFilterTags.includes(tag)) {
                          setSelectedFilterTags(
                            selectedFilterTags.filter((t) => t !== tag),
                          );
                        } else {
                          setSelectedFilterTags([...selectedFilterTags, tag]);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 ${
                        selectedFilterTags.includes(tag)
                          ? "bg-sky-500 border-sky-500 text-white"
                          : "bg-white border-gray-200 text-gray-500"
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 퀵스타트 버튼 */}
        <div className="mb-8 flex justify-center">
          <button
            onClick={() => setIsQuickStartOpen(true)}
            className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-extrabold text-lg px-8 py-4 rounded-full shadow-lg transform transition-all hover:scale-105 flex items-center gap-2"
          >
            ⚡ クイックスタート！
          </button>
        </div>

        {/* 로딩 중일 때와 로딩이 끝났을 때 화면을 다르게 보여줘 */}
        {isLoading ? (
          <div className="text-center text-gray-500 py-10 font-bold">
            データを読み込んでいます...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {quizzes
              .filter((quiz) => {
                // 1. 카테고리 탭 필터
                const categoryMatch =
                  selectedCategory === "すべて" ||
                  quiz.type === selectedCategory;

                // 2. 텍스트 검색 (제목, 작성자만)
                const keyword = searchQuery.toLowerCase();
                const textMatch =
                  !searchQuery ||
                  quiz.title?.toLowerCase().includes(keyword) ||
                  quiz.author?.toLowerCase().includes(keyword);

                // 3. 태그 버튼 필터
                const tagMatch =
                  selectedFilterTags.length === 0 ||
                  selectedFilterTags.every(
                    (tag) => quiz.tags && quiz.tags.includes(tag),
                  );

                // 세 가지 조건이 모두 맞아야 화면에 보여줌!
                return categoryMatch && textMatch && tagMatch;
              })
              .map((quiz) => (
                // URL 뒤에 ?id=숫자 형태로 퀴즈 번호를 달아서 넘겨줄 거야 (다음 단계를 위한 빌드업!)
                <Link
                  href={`/quiz?id=${quiz.id}`}
                  key={quiz.id}
                  className="group block bg-white rounded-3xl shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1 overflow-hidden border border-gray-100"
                >
                  <div className="h-32 bg-sky-50 flex items-center justify-center relative">
                    {quiz.thumbnail_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={quiz.thumbnail_url}
                        alt="thumbnail"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl">🎮</span>
                    )}
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-sky-600 shadow-sm">
                      {quiz.type}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-sky-500 transition-colors">
                      {quiz.title}
                    </h3>

                    {/* 설명이 있으면 보여주기 (최대 2줄) */}
                    {quiz.description && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                        {quiz.description}
                      </p>
                    )}

                    {/* 태그 영역 */}
                    <div className="flex flex-wrap gap-1 mt-auto pt-2">
                      {quiz.tags?.map((t: string) => (
                        <span
                          key={t}
                          className="text-[10px] text-sky-500 font-bold bg-sky-50 px-2 py-0.5 rounded-full"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>

                    <div className="flex justify-between items-center text-xs text-gray-400 font-medium mt-4">
                      <span>作成者: {quiz.author}</span>
                      <span className="bg-gray-50 px-2 py-1 rounded-md text-gray-500">
                        ▶ {quiz.plays}回 プレイ
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        )}
      </div>

      {/* 퀵스타트 설정 모달창 */}
      {isQuickStartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setIsQuickStartOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold text-xl"
            >
              ✕
            </button>

            <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
              ⚡ クイックスタート設定
            </h2>

            {qsTracks.length === 0 ? (
              <div className="space-y-6">
                {/* 1. 가수/아티스트 이름 입력 */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    アーティスト名 (아티스트명)
                  </label>
                  <input
                    type="text"
                    value={qsArtist}
                    onChange={(e) => setQsArtist(e.target.value)}
                    placeholder="例: 米津玄師, YOASOBI..."
                    className="w-full bg-gray-50 border-2 border-gray-100 focus:border-purple-400 rounded-xl px-4 py-3 outline-none font-bold"
                  />
                </div>

                {/* 2. 문제 개수 선택 */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    問題数 (문제 수)
                  </label>
                  <div className="flex gap-2">
                    {[10, 20, 30, 50].map((num) => (
                      <button
                        key={num}
                        onClick={() => setQsCount(num)}
                        className={`flex-1 py-2 rounded-xl font-bold border-2 transition-all ${qsCount === num ? "bg-purple-500 border-purple-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                      >
                        {num}問
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. 퀴즈 타입 선택 */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    クイズタイプ (퀴즈 타입)
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setQsType("intro")}
                      className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${qsType === "intro" ? "bg-purple-500 border-purple-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                    >
                      🎵 イントロ (인트로)
                    </button>
                    <button
                      onClick={() => setQsType("random")}
                      className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${qsType === "random" ? "bg-purple-500 border-purple-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                    >
                      🎲 ランダム (랜덤 구간)
                    </button>
                  </div>
                </div>

                {/* 4. 재생 시간 선택 */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    再生時間 (재생 시간)
                  </label>
                  <div className="flex gap-2">
                    {[1, 3, 5, 10].map((sec) => (
                      <button
                        key={sec}
                        onClick={() => setQsDuration(sec)}
                        className={`flex-1 py-2 rounded-xl font-bold border-2 transition-all ${qsDuration === sec ? "bg-purple-500 border-purple-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                      >
                        {sec}秒
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. 문제당 제한 시간 선택 */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    1問あたりの制限時間 (제한 시간)
                  </label>
                  <select
                    value={qsTimeLimit}
                    onChange={(e) => setQsTimeLimit(Number(e.target.value))}
                    className="w-full bg-gray-50 border-2 border-gray-100 focus:border-purple-400 rounded-xl px-4 py-3 outline-none font-bold text-gray-600"
                  >
                    <option value={0}>制限なし (무제한)</option>
                    <option value={5}>5秒 (5초)</option>
                    <option value={10}>10秒 (10초)</option>
                    <option value={30}>30秒 (30초)</option>
                  </select>
                </div>

                {/* 곡 탐색 버튼 */}
                <button
                  onClick={() => {
                    if (!qsArtist.trim()) {
                      alert(
                        "アーティスト名を入力してください！ (아티스트명을 입력해주세요!)",
                      );
                      return;
                    }
                    // 👉 다음 단계: 여기서 유튜브 API를 호출하는 함수 실행!
                    fetchYouTubeTracks(qsArtist, qsCount);
                  }}
                  disabled={isFetching}
                  className="w-full bg-gray-800 hover:bg-black text-white font-black text-lg py-4 rounded-xl transition-all shadow-md mt-2"
                >
                  {isFetching
                    ? "🔍 検索中... (검색 중...)"
                    : "曲を探す (곡 찾기 🔍)"}
                </button>
              </div>
            ) : (
              // 곡 검색이 완료되었을 때 뜨는 화면!
              <div className="space-y-4 text-center py-6">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-xl font-black text-gray-800 mb-2">
                  「{qsArtist}」の曲を{" "}
                  <span className="text-purple-500">{qsTracks.length}曲</span>{" "}
                  見つけました！
                </h3>
                <p className="text-sm text-gray-500 mb-8 font-bold">
                  すぐに始めますか？それとも問題を確認しますか？
                  <br />
                  (바로 시작할까요? 아니면 문제를 검수할까요?)
                </p>

                <button
                  onClick={handleStartQuickQuiz} // 👈 1번에서 만든 함수 바로 실행!
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white font-black text-lg py-4 rounded-xl transition-all shadow-md"
                >
                  🎯 すぐにクイズ開始！ (바로 퀴즈 시작!)
                </button>

                <button
                  onClick={() => setIsReviewOpen(true)} // 👈 여기서 검수 모달창 열기!
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-lg py-4 rounded-xl transition-all"
                >
                  👀 問題を確認・編集する (문제 검수하기)
                </button>

                <button
                  onClick={() => setQsTracks([])} // 다시 처음으로 돌아가기
                  className="mt-4 text-sm font-bold text-gray-400 hover:text-gray-600 underline"
                >
                  ← 条件を変えてやり直す (다시 검색하기)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 검색된 곡 리스트 확인 및 편집 모달창 */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl relative flex flex-col max-h-[80vh]">
            <button
              onClick={() => setIsReviewOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold text-xl"
            >
              ✕
            </button>

            <h2 className="text-xl font-black text-gray-800 mb-2">
              「{qsArtist}」のリスト ({qsTracks.length} / {qsCount}問)
            </h2>
            <p className="text-sm text-gray-500 mb-4 font-bold">
              除外したい曲は「✕」を押してください。 (제외하고 싶은 곡은 X를
              눌러주세요.)
            </p>

            {/* 곡 리스트 (스크롤 가능) */}
            <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-2">
              {qsTracks.map((track) => (
                <div
                  key={track.id.videoId}
                  className="flex items-center gap-3 bg-gray-50 p-2 rounded-xl border border-gray-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={track.snippet.thumbnails.default.url}
                    alt="thumb"
                    className="w-16 h-12 object-cover rounded-md"
                  />
                  <div className="flex-1 overflow-hidden">
                    <p
                      className="text-sm font-bold text-gray-700 truncate"
                      dangerouslySetInnerHTML={{ __html: track.snippet.title }}
                    ></p>
                  </div>
                  <button
                    onClick={() => {
                      // 🚀 X 버튼 누르면 리스트에서 제거!
                      setQsTracks(
                        qsTracks.filter(
                          (t) => t.id.videoId !== track.id.videoId,
                        ),
                      );
                    }}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            {/* 하단 컨트롤 영역 */}
            <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
              {/* 곡이 모자랄 때 추가로 뽑는 버튼 */}
              {qsTracks.length < qsCount && (
                <button
                  onClick={() =>
                    fetchYouTubeTracks(
                      qsArtist,
                      qsCount - qsTracks.length,
                      nextPageToken,
                    )
                  }
                  disabled={isFetching}
                  className="w-full py-3 rounded-xl font-bold border-2 border-dashed border-purple-400 text-purple-600 hover:bg-purple-50 transition-all"
                >
                  {isFetching
                    ? "追加検索中... (추가 검색 중...)"
                    : `足りない ${qsCount - qsTracks.length}曲を追加する (모자란 곡 추가하기)`}
                </button>
              )}

              {/* 🚀 최종 퀴즈 시작 버튼 */}
              <button
                onClick={handleStartQuickQuiz}
                disabled={qsTracks.length < qsCount || isFetching}
                className={`w-full font-black text-lg py-4 rounded-xl transition-all shadow-md mt-2 ${
                  qsTracks.length >= qsCount && !isFetching
                    ? "bg-sky-500 hover:bg-sky-600 text-white transform active:scale-95"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                {isFetching
                  ? "⏳ クイズ作成中... (생성 중...)"
                  : "🎯 このリストでクイズ開始！ (퀴즈 시작!)"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
