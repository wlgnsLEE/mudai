export const getYoutubeThumbnail = (url: string) => {
  if (!url) return null;

  // 일반 watch URL, youtu.be, embed URL 등에서 videoId만 추출한다.
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;

  const match = url.match(regExp);

  if (match && match[2].length === 11) {
    return `https://img.youtube.com/vi/${match[2]}/mqdefault.jpg`;
  }

  return null;
};

export const createStorageFileName = ({
  userId,
  prefix,
  fileExt,
}: {
  userId: string;
  prefix: string;
  fileExt: string;
}) => {
  // Storage policy와 cleanup 검증을 맞추기 위해 userId prefix를 항상 붙인다.
  const safeExt = fileExt || "png";

  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${userId}/${prefix}_${crypto.randomUUID()}.${safeExt}`;
  }

  // randomUUID를 지원하지 않는 환경용 fallback.
  return `${userId}/${prefix}_${Date.now()}_${Math.random()
    .toString(36)
    .substring(2)}.${safeExt}`;
};

export const toSecondsNumber = (value: number | string | null | undefined) => {
  // 빈 문자열이 Number("") === 0으로 바뀌는 동작에 의존하지 않고 명시적으로 처리한다.
  if (value === "" || value === null || value === undefined) {
    return 0;
  }

  const numericValue = Number(value);

  return Number.isFinite(numericValue) ? numericValue : 0;
};
