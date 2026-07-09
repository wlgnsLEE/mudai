"use client";

import { useEffect, useRef, useState } from "react";

type Hole = {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

const CELL_W = 50;
const CELL_H = 40;
const GAP_CELLS = 1;

const touchesOrOverlaps = (a: Hole, b: Hole) => {
  return (
    a.x - GAP_CELLS < b.x + b.w &&
    a.x + a.w + GAP_CELLS > b.x &&
    a.y - GAP_CELLS < b.y + b.h &&
    a.y + a.h + GAP_CELLS > b.y
  );
};

export function GridHoles() {
  const ref = useRef<HTMLDivElement>(null);
  const [holes, setHoles] = useState<Hole[]>([]);

  useEffect(() => {
    const generate = () => {
      const parent = ref.current?.parentElement;
      if (!parent) return;

      const width = parent.clientWidth;
      const height = parent.scrollHeight;

      const cols = Math.floor(width / CELL_W);
      const rows = Math.floor(height / CELL_H);

      const count = Math.min(30, Math.max(10, Math.floor((cols * rows) / 50)));

      const nextHoles: Hole[] = [];
      const maxAttempts = count * 20;

      let attempts = 0;

      while (nextHoles.length < count && attempts < maxAttempts) {
        attempts += 1;

        const w = Math.floor(Math.random() * 4) + 1;
        const h = Math.floor(Math.random() * 4) + 1;

        const candidate: Hole = {
          id: attempts,
          x: Math.floor(Math.random() * Math.max(1, cols - w + 1)),
          y: Math.floor(Math.random() * Math.max(1, rows - h + 1)),
          w,
          h,
        };

        const hasOverlap = nextHoles.some((hole) =>
          touchesOrOverlaps(candidate, hole),
        );

        if (hasOverlap) {
          continue;
        }

        nextHoles.push(candidate);
      }

      setHoles(nextHoles);
    };

    generate();

    const resizeObserver = new ResizeObserver(generate);
    if (ref.current?.parentElement) {
      resizeObserver.observe(ref.current.parentElement);
    }

    window.addEventListener("resize", generate);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", generate);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {holes.map((hole) => (
        <div
          key={hole.id}
          className="absolute bg-slate-50 dark:bg-zinc-950/95 "
          style={{
            left: `${hole.x * CELL_W + 1}px`,
            top: `${hole.y * CELL_H + 1}px`,
            width: `${hole.w * CELL_W - 1}px`,
            height: `${hole.h * CELL_H - 1}px`,
          }}
        />
      ))}
    </div>
  );
}
