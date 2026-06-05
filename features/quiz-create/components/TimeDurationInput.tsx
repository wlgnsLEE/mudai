type TimeDurationInputProps = {
  value: number | string;
  onChange: (totalSeconds: number | "") => void;
  maxSeconds?: number;
};

export const TimeDurationInput = ({
  value,
  onChange,
  maxSeconds,
}: TimeDurationInputProps) => {
  const isEmpty = value === "" || value === null || value === undefined;
  const secNum = isEmpty ? 0 : Number(value);

  const h = Math.floor(secNum / 3600)
    .toString()
    .padStart(2, "0");

  const m = Math.floor((secNum % 3600) / 60)
    .toString()
    .padStart(2, "0");

  const s = Math.floor(secNum % 60)
    .toString()
    .padStart(2, "0");

  const handleChange = (type: "h" | "m" | "s", val: string) => {
    let num = val === "" ? 0 : parseInt(val, 10);

    if (Number.isNaN(num)) num = 0;

    // 분/초는 0~59 범위로 고정해서 시간 입력 오류를 방지한다.
    if (type !== "h" && num > 59) num = 59;
    if (num < 0) num = 0;

    const newH = type === "h" ? num : parseInt(h, 10);
    const newM = type === "m" ? num : parseInt(m, 10);
    const newS = type === "s" ? num : parseInt(s, 10);

    let newTotal = newH * 3600 + newM * 60 + newS;

    // 영상 길이를 초과한 구간 입력을 방지한다.
    if (maxSeconds && newTotal > maxSeconds) {
      newTotal = maxSeconds;
    }

    onChange(newTotal);
  };

  return (
    <div className="flex items-center justify-center gap-1 w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-2 py-3 dark:bg-zinc-900 dark:border-zinc-900 shadow-lg focus-within:-translate-y-1 focus-within:shadow-2xl dark:focus-within:border-b-zinc-400 ease-in-out duration-500 transition-all cursor-text">
      <input
        type="number"
        value={isEmpty ? "" : h}
        onChange={(e) => handleChange("h", e.target.value)}
        className="w-10 text-center bg-transparent outline-none dark:text-zinc-200 font-bold"
        placeholder="00"
      />
      <span className="font-bold text-gray-400 dark:text-zinc-600">:</span>
      <input
        type="number"
        value={isEmpty ? "" : m}
        onChange={(e) => handleChange("m", e.target.value)}
        className="w-10 text-center bg-transparent outline-none dark:text-zinc-200 font-bold"
        placeholder="00"
      />
      <span className="font-bold text-gray-400 dark:text-zinc-600">:</span>
      <input
        type="number"
        value={isEmpty ? "" : s}
        onChange={(e) => handleChange("s", e.target.value)}
        className="w-10 text-center bg-transparent outline-none dark:text-zinc-200 font-bold"
        placeholder="00"
      />
    </div>
  );
};
