import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { BasicInfoModal } from "./BasicInfoModal";

const baseProps = {
  isOpen: true,
  isEditMode: false,
  isLoading: false,
  title: "Sample quiz",
  description: "Sample description",
  thumbnailPreview: "",
  quizType: "画像" as const,
  isPublic: true,
  isPolicyAccepted: false,
  selectedTags: [],
  tagList: ["ゲーム", "漫画"] as const,
  isTagListOpen: false,
  onPolicyAcceptedChange: vi.fn(),
  onTitleChange: vi.fn(),
  onDescriptionChange: vi.fn(),
  onThumbnailSelect: vi.fn(),
  onThumbnailClear: vi.fn(),
  onQuizTypeChange: vi.fn(),
  onPublicChange: vi.fn(),
  onTagListOpenChange: vi.fn(),
  onToggleTag: vi.fn(),
  onComplete: vi.fn(),
};

describe("BasicInfoModal policy confirmation", () => {
  it("renders policy links and disabled submit message before policy acceptance", () => {
    const html = renderToStaticMarkup(<BasicInfoModal {...baseProps} />);

    expect(html).toContain("/terms");
    expect(html).toContain("/copyright");
    expect(html).toContain("確認事項に同意してください");
    expect(html).toContain("disabled");
  });

  it("renders create button text after policy acceptance", () => {
    const html = renderToStaticMarkup(
      <BasicInfoModal {...baseProps} isPolicyAccepted />,
    );

    expect(html).toContain("問題を作成する");
    expect(html).not.toContain("確認事項に同意してください");
  });

  it("renders edit copy after edit data has loaded", () => {
    const html = renderToStaticMarkup(
      <BasicInfoModal
        {...baseProps}
        isEditMode
        isPolicyAccepted
      />,
    );

    expect(html).toContain("基本情報を編集");
    expect(html).toContain("変更を適用する");
  });

  it("renders a skeleton instead of empty form values while editing loads", () => {
    const html = renderToStaticMarkup(
      <BasicInfoModal {...baseProps} isEditMode isLoading />,
    );

    expect(html).toContain("クイズ情報を読み込んでいます");
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain('placeholder="タイトルを入力"');
  });

  it("does not render modal content when closed", () => {
    const html = renderToStaticMarkup(
      <BasicInfoModal {...baseProps} isOpen={false} />,
    );

    expect(html).not.toContain("基本情報設定");
  });
});
