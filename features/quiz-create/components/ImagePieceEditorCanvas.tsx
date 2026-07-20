"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type Konva from "konva";
import {
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  Stage,
  Transformer,
} from "react-konva";
import { Grid3X3, RotateCcw, Trash2, Undo2 } from "lucide-react";

type Point = { x: number; y: number };

type ImagePiece = {
  id: string;
  sourceX: number;
  sourceY: number;
  sourceWidth: number;
  sourceHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ImagePieceEditorCanvasHandle = {
  exportFile: () => Promise<File>;
};

type ImagePieceEditorCanvasProps = {
  sourceUrl: string;
};

const MAX_WORKSPACE_EDGE = 1600;
const MAX_DISPLAY_HEIGHT = 440;
const MIN_PIECE_SIZE = 12;
const GRID_COLUMNS = 8;
const GRID_ROWS = 4;

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

const exportStageToBlob = (
  stage: Konva.Stage,
  targetWidth: number,
  targetHeight: number,
) => {
  return new Promise<Blob>((resolve, reject) => {
    const pixelRatio = Math.max(
      targetWidth / stage.width(),
      targetHeight / stage.height(),
    );
    const renderedCanvas = stage.toCanvas({ pixelRatio });
    const outputCanvas = document.createElement("canvas");
    const context = outputCanvas.getContext("2d");

    if (!context) {
      reject(new Error("編集結果を作成できませんでした。"));
      return;
    }

    outputCanvas.width = targetWidth;
    outputCanvas.height = targetHeight;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(renderedCanvas, 0, 0, targetWidth, targetHeight);

    outputCanvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
        return;
      }

      reject(new Error("編集結果を作成できませんでした。"));
    }, "image/png");
  });
};

export const ImagePieceEditorCanvas = forwardRef<
  ImagePieceEditorCanvasHandle,
  ImagePieceEditorCanvasProps
>(({ sourceUrl }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const resultStageRef = useRef<Konva.Stage>(null);
  const resultGuideLayerRef = useRef<Konva.Layer>(null);
  const resultSelectionLayerRef = useRef<Konva.Layer>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const pieceNodeRefs = useRef(new Map<string, Konva.Image>());
  const pieceSequenceRef = useRef(0);

  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [pieces, setPieces] = useState<ImagePiece[]>([]);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [selectionStart, setSelectionStart] = useState<Point | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<Point | null>(null);
  const [isGridVisible, setIsGridVisible] = useState(true);

  useEffect(() => {
    const image = new window.Image();

    image.onload = () => setSourceImage(image);
    image.onerror = () => setSourceImage(null);
    image.src = sourceUrl;

    return () => {
      image.onload = null;
      image.onerror = null;
      image.src = "";
    };
  }, [sourceUrl]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateWidth = () => setContainerWidth(container.clientWidth);
    const observer = new ResizeObserver(updateWidth);

    updateWidth();
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const sourceWorkspaceSize = useMemo(() => {
    if (!sourceImage) return { width: 1, height: 1 };

    const scale = Math.min(
      1,
      MAX_WORKSPACE_EDGE /
        Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight),
    );

    return {
      width: Math.max(1, Math.round(sourceImage.naturalWidth * scale)),
      height: Math.max(1, Math.round(sourceImage.naturalHeight * scale)),
    };
  }, [sourceImage]);

  const panelWidth = useMemo(() => {
    return containerWidth >= 1024
      ? Math.max(280, (containerWidth - 24) / 2)
      : Math.max(280, containerWidth);
  }, [containerWidth]);

  const sourceDisplaySize = useMemo(() => {
    const scale = Math.min(
      panelWidth / sourceWorkspaceSize.width,
      MAX_DISPLAY_HEIGHT / sourceWorkspaceSize.height,
      1,
    );

    return {
      width: Math.max(1, Math.round(sourceWorkspaceSize.width * scale)),
      height: Math.max(1, Math.round(sourceWorkspaceSize.height * scale)),
      scale,
    };
  }, [panelWidth, sourceWorkspaceSize]);

  const displayPanelHeight = Math.max(288, sourceDisplaySize.height + 18);
  const resultDisplaySize = sourceDisplaySize;

  const getWorkspacePoint = useCallback(
    (stage: Konva.Stage): Point | null => {
      const pointer = stage.getPointerPosition();
      if (!pointer) return null;

      return {
        x: clamp(
          pointer.x / sourceDisplaySize.scale,
          0,
          sourceWorkspaceSize.width,
        ),
        y: clamp(
          pointer.y / sourceDisplaySize.scale,
          0,
          sourceWorkspaceSize.height,
        ),
      };
    },
    [sourceDisplaySize.scale, sourceWorkspaceSize],
  );

  const handleSelectionStart = useCallback(
    (event: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
      const point = getWorkspacePoint(event.target.getStage()!);
      if (!point) return;

      setSelectionStart(point);
      setSelectionEnd(point);
    },
    [getWorkspacePoint],
  );

  const handleSelectionMove = useCallback(
    (event: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
      if (!selectionStart) return;

      const point = getWorkspacePoint(event.target.getStage()!);
      if (point) setSelectionEnd(point);
    },
    [getWorkspacePoint, selectionStart],
  );

  const finishSelection = useCallback(() => {
    if (!selectionStart || !selectionEnd) return;

    const sourceX = Math.min(selectionStart.x, selectionEnd.x);
    const sourceY = Math.min(selectionStart.y, selectionEnd.y);
    const sourceWidth = Math.abs(selectionEnd.x - selectionStart.x);
    const sourceHeight = Math.abs(selectionEnd.y - selectionStart.y);

    setSelectionStart(null);
    setSelectionEnd(null);

    if (sourceWidth < MIN_PIECE_SIZE || sourceHeight < MIN_PIECE_SIZE) return;

    const id = `piece-${pieceSequenceRef.current++}`;
    const piece: ImagePiece = {
      id,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      x: sourceX,
      y: sourceY,
      width: sourceWidth,
      height: sourceHeight,
    };

    setPieces((current) => [...current, piece]);
    setSelectedPieceId(id);
  }, [selectionEnd, selectionStart]);

  const selectionRect = useMemo(() => {
    if (!selectionStart || !selectionEnd) return null;

    return {
      x: Math.min(selectionStart.x, selectionEnd.x) * sourceDisplaySize.scale,
      y: Math.min(selectionStart.y, selectionEnd.y) * sourceDisplaySize.scale,
      width:
        Math.abs(selectionEnd.x - selectionStart.x) * sourceDisplaySize.scale,
      height:
        Math.abs(selectionEnd.y - selectionStart.y) * sourceDisplaySize.scale,
    };
  }, [selectionEnd, selectionStart, sourceDisplaySize.scale]);

  const removeSelectedPiece = useCallback(() => {
    if (!selectedPieceId) return;

    setPieces((current) =>
      current.filter((piece) => piece.id !== selectedPieceId),
    );
    setSelectedPieceId(null);
  }, [selectedPieceId]);

  const undoLastPiece = useCallback(() => {
    setPieces((current) => current.slice(0, -1));
    setSelectedPieceId(null);
  }, []);

  const resetPieces = useCallback(() => {
    setPieces([]);
    setSelectedPieceId(null);
  }, []);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    const selectedNode = selectedPieceId
      ? pieceNodeRefs.current.get(selectedPieceId)
      : null;

    transformer.nodes(selectedNode ? [selectedNode] : []);
    transformer.getLayer()?.batchDraw();
  }, [pieces, selectedPieceId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!selectedPieceId) return;

      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        removeSelectedPiece();
        return;
      }

      const movement = event.shiftKey ? 10 : 1;
      const offset = {
        ArrowLeft: { x: -movement, y: 0 },
        ArrowRight: { x: movement, y: 0 },
        ArrowUp: { x: 0, y: -movement },
        ArrowDown: { x: 0, y: movement },
      }[event.key];

      if (!offset) return;

      event.preventDefault();
      setPieces((current) =>
        current.map((piece) =>
          piece.id === selectedPieceId
            ? {
                ...piece,
                x: clamp(
                  piece.x + offset.x,
                  0,
                  sourceWorkspaceSize.width - piece.width,
                ),
                y: clamp(
                  piece.y + offset.y,
                  0,
                  sourceWorkspaceSize.height - piece.height,
                ),
              }
            : piece,
        ),
      );
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [removeSelectedPiece, selectedPieceId, sourceWorkspaceSize]);

  useImperativeHandle(
    ref,
    () => ({
      exportFile: async () => {
        if (pieces.length === 0) {
          throw new Error("切り抜く範囲を1つ以上選択してください。");
        }

        const stage = resultStageRef.current;
        if (!stage || !sourceImage) {
          throw new Error("編集結果を作成できませんでした。");
        }

        resultGuideLayerRef.current?.hide();
        resultSelectionLayerRef.current?.hide();

        try {
          const blob = await exportStageToBlob(
            stage,
            sourceImage.naturalWidth,
            sourceImage.naturalHeight,
          );

          return new File([blob], `partial-question-${Date.now()}.png`, {
            type: "image/png",
          });
        } finally {
          if (isGridVisible) {
            resultGuideLayerRef.current?.show();
          }

          resultSelectionLayerRef.current?.show();
        }
      },
    }),
    [isGridVisible, pieces.length, sourceImage],
  );

  if (!sourceImage || containerWidth === 0) {
    return (
      <div
        ref={containerRef}
        className="flex min-h-96 items-center justify-center text-sm font-medium text-slate-500"
      >
        画像を読み込んでいます...
      </div>
    );
  }

  return (
    <div ref={containerRef} className="grid gap-6 lg:grid-cols-2">
      <section className="min-w-0">
        <div className="mb-3 flex h-11 items-center justify-between">
          <h3 className="font-bold text-slate-800 dark:text-zinc-200">
            元画像
          </h3>
          <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-zinc-400">
            {pieces.length} ピース
          </span>
        </div>

        <div
          className="flex items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-100 p-2 dark:border-zinc-700 dark:bg-zinc-900"
          style={{ height: displayPanelHeight }}
        >
          <Stage
            width={sourceDisplaySize.width}
            height={sourceDisplaySize.height}
            onMouseDown={handleSelectionStart}
            onMouseMove={handleSelectionMove}
            onMouseUp={finishSelection}
            onMouseLeave={finishSelection}
            onTouchStart={handleSelectionStart}
            onTouchMove={handleSelectionMove}
            onTouchEnd={finishSelection}
            style={{ cursor: "crosshair", touchAction: "none" }}
          >
            <Layer>
              <KonvaImage
                image={sourceImage}
                width={sourceDisplaySize.width}
                height={sourceDisplaySize.height}
                listening={false}
              />
              {pieces.map((piece) => (
                <Rect
                  key={piece.id}
                  x={piece.sourceX * sourceDisplaySize.scale}
                  y={piece.sourceY * sourceDisplaySize.scale}
                  width={piece.sourceWidth * sourceDisplaySize.scale}
                  height={piece.sourceHeight * sourceDisplaySize.scale}
                  fill="rgba(14, 165, 233, 0.16)"
                  stroke="#0284c7"
                  strokeWidth={2}
                  listening={false}
                />
              ))}
              {selectionRect && (
                <Rect
                  {...selectionRect}
                  fill="rgba(37, 99, 235, 0.18)"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dash={[6, 4]}
                  listening={false}
                />
              )}
            </Layer>
          </Stage>
        </div>
      </section>

      <section className="min-w-0">
        <div className="mb-3 flex h-11 items-center justify-between gap-3">
          <h3 className="font-bold text-slate-800 dark:text-zinc-200">
            編集結果
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsGridVisible((current) => !current)}
              aria-label="配置グリッドを切り替える"
              aria-pressed={isGridVisible}
              title={isGridVisible ? "グリッドを非表示" : "グリッドを表示"}
              className={`flex size-11 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                isGridVisible
                  ? "border-blue-300 bg-blue-50 text-blue-600 dark:border-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                  : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              <Grid3X3 className="size-4" />
            </button>
            <button
              type="button"
              onClick={undoLastPiece}
              disabled={pieces.length === 0}
              aria-label="最後のピースを取り消す"
              title="元に戻す"
              className="flex size-11 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              <Undo2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={removeSelectedPiece}
              disabled={!selectedPieceId}
              aria-label="選択したピースを削除する"
              title="選択を削除"
              className="flex size-11 items-center justify-center rounded-md border border-slate-200 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-red-950/30"
            >
              <Trash2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={resetPieces}
              disabled={pieces.length === 0}
              aria-label="すべてのピースをリセットする"
              title="すべてリセット"
              className="flex size-11 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>
        </div>

        <div
          className="flex items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50 p-2 dark:border-zinc-700 dark:bg-zinc-900"
          style={{ height: displayPanelHeight }}
        >
          <Stage
            ref={resultStageRef}
            width={resultDisplaySize.width}
            height={resultDisplaySize.height}
            onMouseDown={(event) => {
              if (event.target === event.target.getStage()) {
                setSelectedPieceId(null);
                event.target.getStage()!.container().style.cursor = "default";
              }
            }}
            style={{ touchAction: "none" }}
          >
            <Layer>
              <Rect
                width={resultDisplaySize.width}
                height={resultDisplaySize.height}
                fill="#ffffff"
                listening={false}
              />
              {pieces.map((piece) => {
                const naturalScaleX =
                  sourceImage.naturalWidth / sourceWorkspaceSize.width;
                const naturalScaleY =
                  sourceImage.naturalHeight / sourceWorkspaceSize.height;

                return (
                  <KonvaImage
                    key={piece.id}
                    ref={(node) => {
                      if (node) {
                        pieceNodeRefs.current.set(piece.id, node);
                      } else {
                        pieceNodeRefs.current.delete(piece.id);
                      }
                    }}
                    image={sourceImage}
                    cropX={piece.sourceX * naturalScaleX}
                    cropY={piece.sourceY * naturalScaleY}
                    cropWidth={piece.sourceWidth * naturalScaleX}
                    cropHeight={piece.sourceHeight * naturalScaleY}
                    x={piece.x * resultDisplaySize.scale}
                    y={piece.y * resultDisplaySize.scale}
                    width={piece.width * resultDisplaySize.scale}
                    height={piece.height * resultDisplaySize.scale}
                    draggable
                    onClick={() => setSelectedPieceId(piece.id)}
                    onTap={() => setSelectedPieceId(piece.id)}
                    onMouseEnter={(event) => {
                      const stage = event.target.getStage();
                      if (stage) stage.container().style.cursor = "grab";
                    }}
                    onMouseLeave={(event) => {
                      if (event.target.isDragging()) return;

                      const stage = event.target.getStage();
                      if (stage) stage.container().style.cursor = "default";
                    }}
                    onDragStart={(event) => {
                      const stage = event.target.getStage();
                      if (stage) stage.container().style.cursor = "grabbing";
                    }}
                    dragBoundFunc={(position) => ({
                      x: clamp(
                        position.x,
                        0,
                        resultDisplaySize.width -
                          piece.width * resultDisplaySize.scale,
                      ),
                      y: clamp(
                        position.y,
                        0,
                        resultDisplaySize.height -
                          piece.height * resultDisplaySize.scale,
                      ),
                    })}
                    onDragEnd={(event) => {
                      const stage = event.target.getStage();
                      if (stage) stage.container().style.cursor = "grab";

                      const x = event.target.x() / resultDisplaySize.scale;
                      const y = event.target.y() / resultDisplaySize.scale;

                      setPieces((current) =>
                        current.map((currentPiece) =>
                          currentPiece.id === piece.id
                            ? { ...currentPiece, x, y }
                            : currentPiece,
                        ),
                      );
                    }}
                    onTransformEnd={(event) => {
                      const node = event.target;
                      const transformedWidth =
                        (node.width() * node.scaleX()) /
                        resultDisplaySize.scale;
                      const transformedHeight =
                        (node.height() * node.scaleY()) /
                        resultDisplaySize.scale;
                      const fitScale = Math.min(
                        1,
                        sourceWorkspaceSize.width / transformedWidth,
                        sourceWorkspaceSize.height / transformedHeight,
                      );
                      const width = transformedWidth * fitScale;
                      const height = transformedHeight * fitScale;

                      node.scaleX(1);
                      node.scaleY(1);

                      const x = clamp(
                        node.x() / resultDisplaySize.scale,
                        0,
                        sourceWorkspaceSize.width - width,
                      );
                      const y = clamp(
                        node.y() / resultDisplaySize.scale,
                        0,
                        sourceWorkspaceSize.height - height,
                      );

                      setPieces((current) =>
                        current.map((currentPiece) =>
                          currentPiece.id === piece.id
                            ? { ...currentPiece, x, y, width, height }
                            : currentPiece,
                        ),
                      );
                    }}
                  />
                );
              })}
            </Layer>

            <Layer
              ref={resultGuideLayerRef}
              visible={isGridVisible}
              listening={false}
            >
              {Array.from({ length: GRID_COLUMNS - 1 }, (_, index) => {
                const x =
                  (resultDisplaySize.width / GRID_COLUMNS) * (index + 1);

                return (
                  <Line
                    key={`vertical-${index}`}
                    points={[x, 0, x, resultDisplaySize.height]}
                    stroke="#64748b"
                    strokeWidth={1}
                    opacity={0.45}
                    dash={[4, 6]}
                    listening={false}
                    perfectDrawEnabled={false}
                  />
                );
              })}

              {Array.from({ length: GRID_ROWS - 1 }, (_, index) => {
                const y =
                  (resultDisplaySize.height / GRID_ROWS) * (index + 1);

                return (
                  <Line
                    key={`horizontal-${index}`}
                    points={[0, y, resultDisplaySize.width, y]}
                    stroke="#64748b"
                    strokeWidth={1}
                    opacity={0.45}
                    dash={[4, 6]}
                    listening={false}
                    perfectDrawEnabled={false}
                  />
                );
              })}
            </Layer>

            <Layer ref={resultSelectionLayerRef}>
              <Transformer
                ref={transformerRef}
                rotateEnabled={false}
                flipEnabled={false}
                keepRatio
                enabledAnchors={[
                  "top-left",
                  "top-right",
                  "bottom-left",
                  "bottom-right",
                ]}
                anchorSize={10}
                anchorCornerRadius={3}
                anchorFill="#ffffff"
                anchorStroke="#2563eb"
                borderStroke="#2563eb"
                borderDash={[6, 4]}
                boundBoxFunc={(oldBox, newBox) => {
                  const minimumSize = 24;

                  if (
                    newBox.width < minimumSize ||
                    newBox.height < minimumSize ||
                    newBox.x < 0 ||
                    newBox.y < 0 ||
                    newBox.x + newBox.width > resultDisplaySize.width ||
                    newBox.y + newBox.height > resultDisplaySize.height
                  ) {
                    return oldBox;
                  }

                  return newBox;
                }}
              />
            </Layer>
          </Stage>
        </div>
      </section>
    </div>
  );
});

ImagePieceEditorCanvas.displayName = "ImagePieceEditorCanvas";
