import { hashString, mulberry32 } from "@/lib/utils";
import { memo } from "react";

const N = 25; // version-2 sized module grid

/** Finder pattern in the QROOK frame shape: 7x7 modules, centered 3x3 square. */
function finderPath(x: number, y: number) {
  const p = (pts: [number, number][]) => "M" + pts.map(([a, b]) => `${a + x} ${b + y}`).join("L") + "Z";
  return [
    p([[0, 0], [7, 0], [7, 4.3], [6, 3.4], [6, 1], [0, 1]]),
    p([[0, 2.7], [1, 3.6], [1, 6], [7, 6], [7, 7], [0, 7]]),
    p([[2, 2], [5, 2], [5, 5], [2, 5]]),
  ].join("");
}

function buildModules(seed: string) {
  const rand = mulberry32(hashString(seed));
  const reserved = (r: number, c: number) =>
    (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8) || (r >= 16 && r <= 20 && c >= 16 && c <= 20);
  const on: boolean[][] = [];
  for (let r = 0; r < N; r++) {
    on.push([]);
    for (let c = 0; c < N; c++) {
      let v = false;
      if (reserved(r, c)) v = false;
      else if (r === 6) v = c % 2 === 0;
      else if (c === 6) v = r % 2 === 0;
      else v = rand() < 0.48;
      on[r].push(v);
    }
  }
  // alignment pattern
  for (let r = 16; r <= 20; r++)
    for (let c = 16; c <= 20; c++) {
      const d = Math.max(Math.abs(r - 18), Math.abs(c - 18));
      on[r][c] = d !== 1;
    }
  let d = "";
  for (let r = 0; r < N; r++) {
    let c = 0;
    while (c < N) {
      if (on[r][c]) {
        let e = c;
        while (e + 1 < N && on[r][e + 1]) e++;
        d += `M${c} ${r}h${e - c + 1}v1h-${e - c + 1}z`;
        c = e + 1;
      } else c++;
    }
  }
  return d + finderPath(0, 0) + finderPath(N - 7, 0) + finderPath(0, N - 7);
}

const cache = new Map<string, string>();
export function qrPath(seed: string) {
  let d = cache.get(seed);
  if (!d) {
    d = buildModules(seed);
    cache.set(seed, d);
  }
  return d;
}

/**
 * Decorative branded QR artwork. Illustrative only: it is not an encoded, scannable QR code.
 */
export const BrandedQR = memo(function BrandedQR({
  seed = "qrook",
  fg = "#F5F3EF",
  bg = "transparent",
  size = 160,
  quiet = 0,
  className,
  title = "Decorative QROOK QR artwork",
}: {
  seed?: string;
  fg?: string;
  bg?: string;
  size?: number | string;
  quiet?: number;
  className?: string;
  title?: string;
}) {
  const v = N + quiet * 2;
  return (
    <svg viewBox={`${-quiet} ${-quiet} ${v} ${v}`} width={size} height={size} className={className} role="img" aria-label={title} shapeRendering="crispEdges">
      {bg !== "transparent" && <rect x={-quiet} y={-quiet} width={v} height={v} fill={bg} />}
      <path d={qrPath(seed)} fill={fg} shapeRendering="geometricPrecision" />
    </svg>
  );
});

export function qrSvgString(seed: string, fg: string, bg: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- QROOK prototype asset. Decorative illustration only: NOT a production-ready or scannable QR code. -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 29 29" width="1024" height="1024"><rect x="-2" y="-2" width="29" height="29" fill="${bg}"/><path d="${qrPath(seed)}" fill="${fg}"/></svg>`;
}
