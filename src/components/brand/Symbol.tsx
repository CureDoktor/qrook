import type { SVGProps } from "react";

/** QROOK symbol: two opposing angular shapes with diagonal cuts, traced from the reference mark. */
export const SYMBOL_PATHS = {
  top: "M0 0H100V41.9L86.5 31.2V10.6H0Z",
  bottom: "M0 55.7L13.4 66.2V85.3H100V95.9H0Z",
};

export function QSymbol({ size = 24, color = "currentColor", title = "QROOK", ...rest }: { size?: number; color?: string; title?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 96" width={size} height={(size * 96) / 100} fill={color} role="img" aria-label={title} {...rest}>
      <path d={SYMBOL_PATHS.top} />
      <path d={SYMBOL_PATHS.bottom} />
    </svg>
  );
}

export function Wordmark({ className = "", size = 15, tracking = "0.42em" }: { className?: string; size?: number; tracking?: string }) {
  return (
    <span
      className={`font-sans font-medium uppercase leading-none ${className}`}
      style={{ fontSize: size, letterSpacing: tracking, marginRight: `-${tracking}` }}
    >
      QROOK
    </span>
  );
}

export function Lockup({ direction = "row", size = 22, className = "" }: { direction?: "row" | "column"; size?: number; className?: string }) {
  if (direction === "column")
    return (
      <span className={`inline-flex flex-col items-center gap-[0.9em] ${className}`}>
        <QSymbol size={size * 2.2} />
        <Wordmark size={size} />
      </span>
    );
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <QSymbol size={size} />
      <Wordmark size={size * 0.62} />
    </span>
  );
}
