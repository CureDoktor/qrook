import { memo, useId } from "react";
import type { Product } from "@/lib/types";
import { BrandedQR, qrPath } from "./BrandedQR";
import { QSymbol, SYMBOL_PATHS } from "./Symbol";

const BODY = {
  men: "M152 34L92 52L22 112L58 180L103 154L104 446Q200 456 296 446L297 154L342 180L378 112L308 52L248 34Q200 50 152 34Z",
  women: "M160 38L106 56L48 106L74 160L112 142Q122 292 110 440Q200 450 290 440Q278 292 288 142L326 160L352 106L294 56L240 38Q200 54 160 38Z",
};
const NECK = {
  men: { front: "M152 34Q200 84 248 34", back: "M152 34Q200 52 248 34", inner: "M152 34Q200 50 248 34Q200 84 152 34Z" },
  women: { front: "M160 38Q200 86 240 38", back: "M160 38Q200 54 240 38", inner: "M160 38Q200 52 240 38Q200 86 160 38Z" },
};

export const garmentTone = (g: "black" | "white") =>
  g === "black"
    ? { base: "#151515", hi: "#222", lo: "#0b0b0b", rib: "#1c1c1c", inner: "#070707", fold: "rgba(255,255,255,0.05)", stitch: "rgba(255,255,255,0.08)", backdrop: "#1C1B1A", backdrop2: "#121212" }
    : { base: "#EFEDE8", hi: "#FAF9F6", lo: "#D9D6CF", rib: "#E6E3DC", inner: "#CFCBC2", fold: "rgba(0,0,0,0.07)", stitch: "rgba(0,0,0,0.12)", backdrop: "#DAD5CC", backdrop2: "#CBC5BA" };

export const Garment = memo(function Garment({
  product,
  view = "front",
  seed,
  className,
  backdrop = true,
}: {
  product: Pick<Product, "gender" | "garment" | "qrColor" | "slug" | "name">;
  view?: "front" | "back";
  seed?: string;
  className?: string;
  backdrop?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const t = garmentTone(product.garment);
  const cut = product.gender;
  const body = BODY[cut];
  const neck = NECK[cut];
  const qrSize = cut === "men" ? 98 : 86;
  const qrY = cut === "men" ? 116 : 120;
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label={`${product.name}, ${view} view (concept illustration)`}>
      <defs>
        <radialGradient id={`bd${id}`} cx="50%" cy="42%" r="70%">
          <stop offset="0%" stopColor={t.backdrop} />
          <stop offset="100%" stopColor={t.backdrop2} />
        </radialGradient>
        <linearGradient id={`sh${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={t.lo} stopOpacity="0.9" />
          <stop offset="0.28" stopColor={t.base} stopOpacity="0" />
          <stop offset="0.72" stopColor={t.base} stopOpacity="0" />
          <stop offset="1" stopColor={t.lo} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`vs${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.hi} stopOpacity="0.5" />
          <stop offset="0.5" stopColor={t.base} stopOpacity="0" />
          <stop offset="1" stopColor={t.lo} stopOpacity="0.5" />
        </linearGradient>
        <pattern id={`st${id}`} width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="0.7" height="1.6" fill="rgba(0,0,0,0.22)" />
        </pattern>
        <filter id={`ds${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity={product.garment === "black" ? 0.55 : 0.16} />
        </filter>
        <filter id={`bl${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <clipPath id={`cl${id}`}>
          <path d={body} />
        </clipPath>
      </defs>
      {backdrop && <rect width="400" height="480" fill={`url(#bd${id})`} />}
      <g filter={`url(#ds${id})`}>
        <path d={body} fill={t.base} />
      </g>
      <g clipPath={`url(#cl${id})`}>
        <rect width="400" height="480" fill={`url(#vs${id})`} />
        <rect x="60" width="280" height="480" fill={`url(#sh${id})`} />
        {/* folds */}
        <path d={cut === "men" ? "M104 300Q170 330 230 440" : "M112 300Q170 330 226 436"} stroke={t.fold} strokeWidth="26" fill="none" filter={`url(#bl${id})`} />
        <path d={cut === "men" ? "M300 220Q250 260 236 330" : "M290 220Q248 260 236 330"} stroke={t.fold} strokeWidth="18" fill="none" filter={`url(#bl${id})`} />
        {/* seams */}
        <path d={cut === "men" ? "M92 52Q106 104 103 154" : "M106 56Q118 100 112 142"} stroke={t.stitch} strokeWidth="1" fill="none" />
        <path d={cut === "men" ? "M308 52Q294 104 297 154" : "M294 56Q282 100 288 142"} stroke={t.stitch} strokeWidth="1" fill="none" />
        <path d={cut === "men" ? "M40 160L74 141" : "M62 146L92 128"} stroke={t.stitch} strokeWidth="0.8" strokeDasharray="2 2" fill="none" />
        <path d={cut === "men" ? "M360 160L326 141" : "M338 146L308 128"} stroke={t.stitch} strokeWidth="0.8" strokeDasharray="2 2" fill="none" />
        <path d={cut === "men" ? "M106 436Q200 446 294 436" : "M112 430Q200 440 288 430"} stroke={t.stitch} strokeWidth="0.8" strokeDasharray="2 2" fill="none" />
      </g>
      {/* neckline */}
      {view === "front" ? (
        <>
          <path d={neck.inner} fill={t.inner} />
          <path d={neck.front} stroke={t.rib} strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d={neck.front} stroke={t.stitch} strokeWidth="0.7" strokeDasharray="1.5 1.5" fill="none" transform="translate(0 5)" />
        </>
      ) : (
        <>
          <path d={neck.back} stroke={t.rib} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d={neck.back} stroke={t.stitch} strokeWidth="0.7" strokeDasharray="1.5 1.5" fill="none" transform="translate(0 5)" />
        </>
      )}
      {view === "front" ? (
        <g transform={`translate(${cut === "men" ? 236 : 228} ${cut === "men" ? 104 : 108})`}>
          <g transform="scale(0.24)">
            <path d={SYMBOL_PATHS.top} fill={product.qrColor} />
            <path d={SYMBOL_PATHS.bottom} fill={product.qrColor} />
            <path d={SYMBOL_PATHS.top} fill={`url(#st${id})`} />
            <path d={SYMBOL_PATHS.bottom} fill={`url(#st${id})`} />
          </g>
        </g>
      ) : (
        <g transform={`translate(${200 - qrSize / 2} ${qrY}) scale(${qrSize / 25})`} opacity="0.94">
          <path d={qrPath(seed ?? product.slug)} fill={product.qrColor} />
        </g>
      )}
    </svg>
  );
});

/** Close-up of the embroidered front symbol. */
export function EmbroideryDetail({ product, className }: { product: Pick<Product, "garment" | "qrColor">; className?: string }) {
  const t = garmentTone(product.garment);
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label="Embroidered symbol detail (concept illustration)">
      <defs>
        <pattern id={`kn${id}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={t.base} />
          <path d="M0 3Q1.5 0 3 3T6 3" stroke={t.fold} strokeWidth="1.2" fill="none" />
          <path d="M0 6Q1.5 3 3 6T6 6" stroke={t.lo} strokeOpacity="0.5" strokeWidth="0.8" fill="none" />
        </pattern>
        <pattern id={`sa${id}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="3" height="3" fill={product.qrColor} />
          <rect width="1.1" height="3" fill="rgba(0,0,0,0.25)" />
          <rect x="1.6" width="0.5" height="3" fill="rgba(255,255,255,0.18)" />
        </pattern>
        <radialGradient id={`vg${id}`} cx="50%" cy="50%" r="70%">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={product.garment === "black" ? 0.6 : 0.25} />
        </radialGradient>
        <filter id={`em${id}`}>
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#000" floodOpacity="0.5" />
        </filter>
      </defs>
      <rect width="400" height="480" fill={`url(#kn${id})`} />
      <g transform="translate(110 150) scale(1.8)" filter={`url(#em${id})`}>
        <path d={SYMBOL_PATHS.top} fill={`url(#sa${id})`} />
        <path d={SYMBOL_PATHS.bottom} fill={`url(#sa${id})`} />
      </g>
      <rect width="400" height="480" fill={`url(#vg${id})`} />
    </svg>
  );
}

/** Close-up of the matte QR decoration on the back. */
export function QRDetail({ product, seed, className }: { product: Pick<Product, "garment" | "qrColor" | "slug">; seed?: string; className?: string }) {
  const t = garmentTone(product.garment);
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={{ background: t.base }} role="img" aria-label="QR decoration detail (concept illustration)">
      <div className="absolute" style={{ left: "-6%", top: "-10%", width: "100%" }}>
        <BrandedQR seed={seed ?? product.slug} fg={product.qrColor} size="100%" />
      </div>
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 40% 35%, transparent 40%, ${product.garment === "black" ? "rgba(0,0,0,.6)" : "rgba(0,0,0,.18)"})` }} />
      <div className="grain absolute inset-0" />
    </div>
  );
}

/** Macro fabric texture: jersey knit with soft directional light. */
export function FabricDetail({ product, className }: { product: Pick<Product, "garment">; className?: string }) {
  const t = garmentTone(product.garment);
  const id = useId().replace(/:/g, "");
  const dark = product.garment === "black";
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Fabric detail (concept illustration)">
      <defs>
        <pattern id={`jk${id}`} width="5" height="7" patternUnits="userSpaceOnUse">
          <rect width="5" height="7" fill={t.base} />
          <path d="M0.4 0.5L2.5 6.3L4.6 0.5" stroke={dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.09)"} strokeWidth="1.1" fill="none" />
          <path d="M2.5 0.2V6.8" stroke={dark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.05)"} strokeWidth="0.5" />
        </pattern>
        <filter id={`tx${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="2" seed="7" />
          <feColorMatrix type="matrix" values={dark ? "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 0" : "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.14 0"} />
        </filter>
        <radialGradient id={`li${id}`} cx="30%" cy="20%" r="90%">
          <stop offset="0" stopColor={dark ? "#fff" : "#fff"} stopOpacity={dark ? 0.08 : 0.35} />
          <stop offset="1" stopColor="#000" stopOpacity={dark ? 0.55 : 0.18} />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#jk${id})`} />
      <rect width="400" height="300" filter={`url(#tx${id})`} />
      <rect width="400" height="300" fill={`url(#li${id})`} />
      <g stroke={t.stitch} strokeWidth="1.2" strokeDasharray="4 3" fill="none">
        <path d="M0 262H400" />
        <path d="M0 272H400" />
      </g>
      <path d="M0 280H400V300H0Z" fill={t.rib} opacity="0.9" />
    </svg>
  );
}

/** Editorial lifestyle concept: garment on a hanger with packaging, low-key light. */
export function LifestyleConcept({ product, className, seed }: { product: Pick<Product, "garment" | "qrColor" | "slug" | "gender" | "name">; className?: string; seed?: string }) {
  const dark = product.garment === "black";
  return (
    <div
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ background: dark ? "linear-gradient(160deg,#2a2622 0%,#0d0c0b 70%)" : "linear-gradient(160deg,#ebe6dd 0%,#b9b2a6 100%)" }}
      role="img"
      aria-label={`${product.name} lifestyle concept (illustration)`}
    >
      <div className="absolute inset-x-0 top-0 h-[55%]" style={{ background: `radial-gradient(ellipse at 70% 0%, ${dark ? "rgba(185,161,122,.22)" : "rgba(255,255,255,.6)"}, transparent 60%)` }} />
      <div className="absolute left-[50%] top-[2%] h-[8%] w-px bg-current opacity-30" style={{ color: dark ? "#b9a17a" : "#333" }} />
      <Garment product={product} view="back" seed={seed} backdrop={false} className="absolute left-[8%] top-[8%] w-[84%]" />
      <div className="absolute bottom-[7%] left-[10%] flex h-[13%] w-[34%] items-center justify-center bg-[#0b0b0b] shadow-[0_20px_40px_rgba(0,0,0,.5)]">
        <QSymbol size={22} color="#B9A17A" />
      </div>
      <div className="grain absolute inset-0" />
    </div>
  );
}
