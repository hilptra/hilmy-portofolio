/**
 * Static stand-in for the 3D sculpture: shown on the server, while the scene
 * loads, and whenever WebGL is unavailable or fails. It reserves the same box
 * as the canvas, so swapping between them causes no layout shift.
 */
export function SculpturePoster() {
  return (
    <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
      <div
        className="aspect-square w-[min(100%,30rem)] rotate-[-24deg] scale-y-[0.62]"
        style={{
          background:
            "conic-gradient(from 200deg, var(--elevated), var(--pixel-yellow), var(--turquoise), var(--sky-blue), var(--lavender), var(--elevated))",
          maskImage:
            "radial-gradient(farthest-side, transparent 56%, #000 58%, #000 98%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(farthest-side, transparent 56%, #000 58%, #000 98%, transparent 100%)",
        }}
      />
    </div>
  );
}
