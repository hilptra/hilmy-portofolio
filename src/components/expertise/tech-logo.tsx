import { memo } from "react";

interface TechLogoProps {
  id: string;
  name: string;
  className?: string;
  tone?: "rpg" | "professional";
}

const TYPOGRAPHIC_FALLBACKS_PRO: Readonly<
  Record<string, { code: string; bg: string; fg: string; border: string }>
> = {
  blade: {
    code: "BL",
    bg: "bg-[#ff623e]/15",
    fg: "text-[#ff8a6d]",
    border: "border-[#ff623e]/40",
  },
  phpmyadmin: {
    code: "pMA",
    bg: "bg-[#d5f36a]/15",
    fg: "text-[#d5f36a]",
    border: "border-[#d5f36a]/40",
  },
  heidisql: {
    code: "HS",
    bg: "bg-[#d5f36a]/15",
    fg: "text-[#d5f36a]",
    border: "border-[#d5f36a]/40",
  },
  "react-three-fiber": {
    code: "R3F",
    bg: "bg-[#1d212b]",
    fg: "text-[#f5f0e8]",
    border: "border-[#f5f0e8]/25",
  },
  "midtrans-sandbox": {
    code: "MT",
    bg: "bg-[#ff623e]/15",
    fg: "text-[#ff8a6d]",
    border: "border-[#ff623e]/40",
  },
  enzonic: {
    code: "EZ",
    bg: "bg-[#d5f36a]/15",
    fg: "text-[#d5f36a]",
    border: "border-[#d5f36a]/40",
  },
  ethiodeploy: {
    code: "ED",
    bg: "bg-[#1d212b]",
    fg: "text-[#f5f0e8]",
    border: "border-[#f5f0e8]/25",
  },
  antigravity: {
    code: "AG",
    bg: "bg-[#1d212b]",
    fg: "text-[#d5f36a]",
    border: "border-[#d5f36a]/40",
  },
  "google-stitch": {
    code: "GS",
    bg: "bg-[#ff623e]/15",
    fg: "text-[#ff8a6d]",
    border: "border-[#ff623e]/40",
  },
};

const TYPOGRAPHIC_FALLBACKS: Readonly<
  Record<string, { code: string; bg: string; fg: string; border: string }>
> = {
  blade: {
    code: "BL",
    bg: "bg-coral-red/20",
    fg: "text-coral-red",
    border: "border-coral-red/60",
  },
  phpmyadmin: {
    code: "pMA",
    bg: "bg-sunset-orange/20",
    fg: "text-sunset-orange",
    border: "border-sunset-orange/60",
  },
  heidisql: {
    code: "HS",
    bg: "bg-meadow-green/20",
    fg: "text-meadow-green",
    border: "border-meadow-green/60",
  },
  "react-three-fiber": {
    code: "R3F",
    bg: "bg-lavender/20",
    fg: "text-lavender",
    border: "border-lavender/60",
  },
  "midtrans-sandbox": {
    code: "MT",
    bg: "bg-sky-blue/20",
    fg: "text-sky-blue",
    border: "border-sky-blue/60",
  },
  enzonic: {
    code: "EZ",
    bg: "bg-turquoise/20",
    fg: "text-turquoise",
    border: "border-turquoise/60",
  },
  ethiodeploy: {
    code: "ED",
    bg: "bg-lavender/20",
    fg: "text-lavender",
    border: "border-lavender/60",
  },
  antigravity: {
    code: "AG",
    bg: "bg-sky-blue/20",
    fg: "text-sky-blue",
    border: "border-sky-blue/60",
  },
  "google-stitch": {
    code: "GS",
    bg: "bg-pixel-yellow/20",
    fg: "text-pixel-yellow",
    border: "border-pixel-yellow/60",
  },
};

function renderBrandSvg(id: string) {
  switch (id) {
    case "typescript":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect width="24" height="24" rx="3" fill="#3178C6" />
          <path
            d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63c.503.332 1.016.582 1.538.749.522.167 1.033.251 1.533.251.31 0 .587-.028.83-.085.244-.057.448-.14.614-.247a1.15 1.15 0 0 0 .383-.384.99.99 0 0 0 .13-.508.99.99 0 0 0-.165-.568 1.99 1.99 0 0 0-.478-.478 5.29 5.29 0 0 0-.772-.444 19.63 19.63 0 0 0-1.023-.444 9.09 9.09 0 0 1-1.203-.6 4.08 4.08 0 0 1-.915-.741 3.16 3.16 0 0 1-.576-.961 3.64 3.64 0 0 1-.198-1.24c0-.617.12-1.148.36-1.592.24-.445.563-.81.972-1.097.408-.287.884-.497 1.428-.63a6.75 6.75 0 0 1 1.658-.2zm-8.488.245h3.58v2.275h-1.89v8.51H6.62v-8.51H4.73V9.995z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "php":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="11.5" ry="6.5" fill="#777BB4" />
          <text
            x="12"
            y="14.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.6"
            fontWeight="700"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            php
          </text>
        </svg>
      );

    case "nextjs":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#111827" stroke="#E5E7EB" strokeWidth="1.2" />
          <path
            d="M8.5 16.5V7.5L16.8 18.2M15.5 7.5v5.2"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    case "react":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="12" r="2.05" fill="#61DAFB" />
          <g fill="none" stroke="#61DAFB" strokeWidth="1.25">
            <ellipse cx="12" cy="12" rx="10" ry="4.2" />
            <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
          </g>
        </svg>
      );

    case "tailwind-css":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M12 6c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 11.818 15.027 13.2 18 13.2c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.334 7.382 14.973 6 12 6zM6 13.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C7.666 19.018 9.027 20.4 12 20.4c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.334 14.582 8.973 13.2 6 13.2z"
            fill="#38BDF8"
          />
        </svg>
      );

    case "alpinejs":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path d="M18.2 7.5 23 12.3l-4.8 4.8-4.8-4.8 4.8-4.8z" fill="#77C1D2" />
          <path d="M5.8 7.5 15.4 17.1H5.8L1 12.3l4.8-4.8z" fill="#2D3441" stroke="#77C1D2" strokeWidth="1" />
        </svg>
      );

    case "laravel":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M23.64 6.14L19.1 3.52a.72.72 0 0 0-.72 0l-4.54 2.62a.72.72 0 0 0-.36.62v5.1l-3.66 2.11V5.22a.72.72 0 0 0-.36-.62L4.92 1.98a.72.72 0 0 0-.72 0L-.34 4.6"
            fill="none"
          />
          <path
            d="M22.5 6.8l-4-2.3-4 2.3v4.6l-4 2.3V5.4l-4-2.3-4 2.3v9.2l8 4.6 8-4.6v-4.6l4-2.3V6.8z"
            fill="none"
            stroke="#FF2D20"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M2.5 5.4l4 2.3v4.6l4 2.3 4-2.3M18.5 11.4l-4-2.3"
            fill="none"
            stroke="#FF2D20"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "codeigniter":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M12.6 2.2c.2 2.4-1.3 4-2.9 5.5C8 9.3 6.8 11 6.8 13.4c0 3.3 2.4 5.9 5.6 6.4-1.6-1.1-2.3-2.6-2-4.2.3-1.5 1.4-2.6 2.3-3.8.5 1.4 1.8 2.2 2.2 3.7.3 1.2 0 2.7-1.1 4.1 2.9-.7 4.9-3.1 4.9-6.2 0-3-1.8-5.1-3.3-7-.9-1.1-1.9-2.4-2.8-4.2z"
            fill="#EE4323"
          />
        </svg>
      );

    case "postgresql":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M17.2 4.2c-1.8-1.1-4.1-.9-5.2.3-1.1-1.2-3.4-1.4-5.2-.3C4.4 5.7 3.8 9 5.1 12.1c1 2.3 2.6 4.2 3.5 5.4.5.7 1.3 1.1 2.1.8.6-.2.9-.8.9-1.5v-3.2c0-.5.4-.9.9-.9s.9.4.9.9v4.7c0 1.2.9 2.2 2.1 2.2 1.2 0 2.2-.9 2.2-2.2V16c1.5-2.1 2.1-4.5 1.6-6.9-.4-2.1-1-3.8-2.1-4.9z"
            fill="#60A5FA"
          />
          <circle cx="9.6" cy="9.2" r="0.9" fill="#171B35" />
          <circle cx="14.4" cy="9.2" r="0.9" fill="#171B35" />
        </svg>
      );

    case "mysql":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M4.5 16.5c2.2-4.6 5.6-8.3 10.6-9.5 1.9-.5 3.8-.2 5.4.8-.9.4-1.6 1-2.1 1.8.9.4 1.6 1.1 2.1 2-.9-.1-1.8.1-2.5.6-2.4 1.6-4.2 3.8-6.4 5.4-1.6 1.1-4.2 1.2-7.1-1.1z"
            fill="#38BDF8"
          />
          <circle cx="15.8" cy="9.4" r="0.8" fill="#171B35" />
        </svg>
      );

    case "threejs":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M3.5 4.5 20 9.2 8.2 20.5 3.5 4.5zm4.1 3.7 2.2 7.5 5.6-5.3-7.8-2.2z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "gsap":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#0AE448" />
          <text
            x="12"
            y="14.5"
            textAnchor="middle"
            fill="#0E100F"
            fontSize="6.8"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            GSAP
          </text>
        </svg>
      );

    case "cloudinary":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M18.2 10.6A5.6 5.6 0 0 0 7.4 9.2 4.3 4.3 0 0 0 6.8 17.7h11a3.6 3.6 0 0 0 .4-7.1z"
            fill="#60A5FA"
          />
          <path
            d="M12 10.2v5.4m0-5.4-2 2m2-2 2 2"
            stroke="#171B35"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    case "postman":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" fill="#FF6C37" />
          <path
            d="M15.8 8.2 10 14l-2-1.8 7.8-4zm-4.5 6.8 3.8-1.5-2.3-2.3-1.5 3.8z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "git":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect
            x="4.2"
            y="4.2"
            width="15.6"
            height="15.6"
            rx="2.4"
            transform="rotate(45 12 12)"
            fill="#F05032"
          />
          <path
            d="M10.2 6.8 14.8 11.4m-2.8-2.8v6.8m0-4.2 2.8 2.8"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="12" cy="8.6" r="1.3" fill="#FFFFFF" />
          <circle cx="12" cy="15.4" r="1.3" fill="#FFFFFF" />
          <circle cx="14.8" cy="12.6" r="1.3" fill="#FFFFFF" />
        </svg>
      );

    case "pnpm":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect x="3" y="3" width="5.2" height="5.2" fill="#F9AD00" />
          <rect x="9.4" y="3" width="5.2" height="5.2" fill="#F9AD00" />
          <rect x="15.8" y="3" width="5.2" height="5.2" fill="#F9AD00" />
          <rect x="9.4" y="9.4" width="5.2" height="5.2" fill="#F9AD00" />
          <rect x="15.8" y="9.4" width="5.2" height="5.2" fill="#9CA3AF" />
          <rect x="3" y="15.8" width="5.2" height="5.2" fill="#9CA3AF" />
          <rect x="9.4" y="15.8" width="5.2" height="5.2" fill="#9CA3AF" />
          <rect x="15.8" y="15.8" width="5.2" height="5.2" fill="#9CA3AF" />
        </svg>
      );

    case "composer":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" fill="#885630" />
          <path
            d="M8.5 8.5c0 2.5-1.5 3.5-1.5 6.5m8.5-6.5c0 2.5 1.5 3.5 1.5 6.5M9.5 16h5"
            stroke="#FFF4DC"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="12" cy="9.5" r="2.2" fill="#FFF4DC" />
        </svg>
      );

    case "laragon":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" fill="#0E83CD" />
          <path
            d="M8.5 7v10h7.5v-2.4h-5V7H8.5z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "xampp":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#FB7A24" />
          <path
            d="M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case "visual-studio-code":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M17.5 2.5 21.5 4.4v15.2l-4 1.9-10.2-9.5-3.8 2.9-1.5-1.1 3.3-3.8-3.3-3.8 1.5-1.1 3.8 2.9 10.2-5.5zm0 4.2-6.8 5.3 6.8 5.3V6.7z"
            fill="#38BDF8"
          />
        </svg>
      );

    case "chatgpt":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" fill="#10A37F" />
          <path
            d="M12 6.5a3.3 3.3 0 0 1 3.1 2.2 3.3 3.3 0 0 1 2.4 4.8 3.3 3.3 0 0 1-2.1 4 3.3 3.3 0 0 1-6.8 0 3.3 3.3 0 0 1-2.1-4 3.3 3.3 0 0 1 2.4-4.8A3.3 3.3 0 0 1 12 6.5z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "claude":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#D97757" />
          <path
            d="M12 5.5v13M5.5 12h13M7.4 7.4l9.2 9.2M16.6 7.4l-9.2 9.2"
            stroke="#FFF4DC"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case "google-gemini":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10z"
            fill="#60A5FA"
          />
        </svg>
      );

    case "figma":
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path d="M8.5 2.5H12v6H8.5a3 3 0 0 1 0-6z" fill="#F24E1E" />
          <path d="M12 2.5h3.5a3 3 0 0 1 0 6H12v-6z" fill="#FF7262" />
          <path d="M8.5 8.5H12v6H8.5a3 3 0 0 1 0-6z" fill="#A259FF" />
          <circle cx="15" cy="11.5" r="3" fill="#1ABCFE" />
          <path d="M8.5 14.5H12v3a3 3 0 0 1-3.5 2.95 3 3 0 0 1 0-5.95z" fill="#0ACF83" />
        </svg>
      );

    default:
      return null;
  }
}

/**
 * Lightweight inline brand SVG logo with typographic badge fallback
 * for tools without a canonical vector mark.
 */
export const TechLogo = memo(function TechLogo({
  id,
  name,
  className = "size-6",
  tone = "rpg",
}: TechLogoProps) {
  const brandSvg = renderBrandSvg(id);
  if (brandSvg) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
        aria-hidden="true"
      >
        {brandSvg}
      </span>
    );
  }

  const fallback =
    tone === "professional"
      ? (TYPOGRAPHIC_FALLBACKS_PRO[id] ?? {
          code: name.slice(0, 2).toUpperCase(),
          bg: "bg-[#1d212b]",
          fg: "text-[#f5f0e8]",
          border: "border-[#f5f0e8]/25",
        })
      : (TYPOGRAPHIC_FALLBACKS[id] ?? {
          code: name.slice(0, 2).toUpperCase(),
          bg: "bg-midnight-navy",
          fg: "text-warm-cream",
          border: "border-outline-variant",
        });

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xs border font-label text-[10px] font-bold leading-none ${fallback.bg} ${fallback.fg} ${fallback.border} ${className}`}
      aria-hidden="true"
    >
      {fallback.code}
    </span>
  );
});
