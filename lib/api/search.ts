import { apiFetch } from "./client";
import type { SearchMusicResponse } from "@/types/api";

export const searchMusic = async ({
  artist,
  limit = 80,
  signal,
}: {
  artist: string;
  limit?: number;
  signal?: AbortSignal;
}): Promise<SearchMusicResponse> => {
  const params = new URLSearchParams();

  params.set("artist", artist);
  params.set("limit", String(limit));

  return apiFetch<SearchMusicResponse>(`/api/search?${params.toString()}`, {
    signal,
  });
};
