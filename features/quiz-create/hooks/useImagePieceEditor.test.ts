import { afterEach, describe, expect, it, vi } from "vitest";
import { createSourceFileFromImageUrl } from "./useImagePieceEditor";

describe("createSourceFileFromImageUrl", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the downloaded image bytes unchanged", async () => {
    const sourceBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(sourceBytes, {
          status: 200,
          headers: { "content-type": "image/png" },
        }),
      ),
    );

    const file = await createSourceFileFromImageUrl(
      "https://example.com/question.png",
    );

    expect(file.type).toBe("image/png");
    expect(file.size).toBe(sourceBytes.byteLength);
    expect(new Uint8Array(await file.arrayBuffer())).toEqual(sourceBytes);
  });
});
