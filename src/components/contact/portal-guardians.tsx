"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

type MageKey = "strange" | "witch";

const MAGE_PALETTE: Record<string, string> = {
  K: "#171B35", // outline
  F: "#FFE8C8", // face / skin
  G: "#E6DEC8", // silver temple / highlight
  R: "#FF6B6B", // cloak / scarlet red
  D: "#C92A2A", // deep crimson
  B: "#2B4C8C", // strange tunic blue
  Y: "#FFE66D", // eye of agamotto / gold
  O: "#FFB84D", // eldritch orange
  E: "#8CE99A", // time stone green
  H: "#7C2D12", // witch hair auburn
  P: "#F783AC", // chaos pink
};

const STRANGE_BASE = [
  ".....KKKKKK.....",
  "....KGGGGGGK....",
  "...KGKKKKKKGK...",
  "...KKFFFFFFKK...",
  "...KKFKKKKFKK...",
  "....KFFFFFFK....",
  "..RRKKKYYKKKRR..",
  ".RRDBBBYYBBBDRR.",
  ".RDBBBBBBBBBBDR.",
  ".R.BBBBYYBBBB.R.",
  "....BBBBBBBB....",
  "....KKBBBBKK....",
  "....KK....KK....",
  "....KK....KK....",
  "...KKK....KKK...",
  "................",
] as const;

const STRANGE_CAST = [
  ".....KKKKKK.....",
  "....KGGGGGGK....",
  "...KGKKKKKKGK...",
  "...KKFFFFFFKK...",
  ".OO.KFKKKKFK.OO.",
  "OYYOKFFFFFFKOYYO",
  ".ORRRKKYYKKKRRO.",
  ".RDBBBBEEBBBBD..",
  ".R.BBBBBBBBBB.R.",
  "....BBBYYBBB....",
  "....BBBBBBBB....",
  "....KKBBBBKK....",
  "....KK....KK....",
  "....KK....KK....",
  "...KKK....KKK...",
  "................",
] as const;

const WITCH_BASE = [
  ".....KRRRRK.....",
  "....KRKKKKRK....",
  "...KRHHHHHHRK...",
  "...KHFFFFFFHK...",
  "...KHFKKKKFHK...",
  "...KHHFFFFHHK...",
  "....KKRRRRKK....",
  "...DRRRRRRRRD...",
  "..DDRRDDDDDRRD..",
  "..DR.DDDDDD.RD..",
  "....DDDDDDDD....",
  "....KKDDDDKK....",
  "....KK....KK....",
  "....KK....KK....",
  "...KKK....KKK...",
  "................",
] as const;

const WITCH_CAST = [
  ".....KRRRRK.....",
  "....KRKKKKRK....",
  "...KRHHHHHHRK...",
  ".PP.KHFFFFHK.PP.",
  "PRRPKFKKKKFKPRRP",
  ".PRHHFFFFFFHHRP.",
  "....KKRRRRKK....",
  "...DRRRRRRRRD...",
  "..DDRRDDDDDRRD..",
  ".....DDDDDD.....",
  "....DDDDDDDD....",
  "....KKDDDDKK....",
  "....KK....KK....",
  "....KK....KK....",
  "...KKK....KKK...",
  "................",
] as const;

const STRANGE_SPARKS = [
  { id: "ss1", x: -24, y: -18, color: "bg-sunset-orange" },
  { id: "ss2", x: 24, y: -18, color: "bg-pixel-yellow" },
  { id: "ss3", x: 0, y: -28, color: "bg-meadow-green" },
  { id: "ss4", x: -18, y: 10, color: "bg-pixel-yellow" },
  { id: "ss5", x: 18, y: 10, color: "bg-sunset-orange" },
] as const;

const WITCH_ORBS = [
  { id: "wo1", x: -26, y: -16, color: "bg-coral-red" },
  { id: "wo2", x: 26, y: -16, color: "bg-candy-pink" },
  { id: "wo3", x: -14, y: -28, color: "bg-candy-pink" },
  { id: "wo4", x: 14, y: -28, color: "bg-coral-red" },
  { id: "wo5", x: 0, y: -32, color: "bg-warm-cream" },
] as const;

function MagePixelSprite({
  mage,
  casting,
  bobOffset = 0,
  className = "w-14 h-14",
}: {
  mage: MageKey;
  casting: boolean;
  bobOffset?: number;
  className?: string;
}) {
  const pixels = useMemo(() => {
    const grid =
      mage === "strange"
        ? casting
          ? STRANGE_CAST
          : STRANGE_BASE
        : casting
          ? WITCH_CAST
          : WITCH_BASE;

    const rects: { x: number; y: number; fill: string }[] = [];
    for (let y = 0; y < grid.length; y += 1) {
      const row = grid[y];
      if (!row) continue;
      for (let x = 0; x < row.length; x += 1) {
        const ch = row[x];
        if (!ch || ch === ".") continue;
        const fill = MAGE_PALETTE[ch];
        if (fill) {
          rects.push({ x, y, fill });
        }
      }
    }
    return rects;
  }, [mage, casting]);

  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      style={
        bobOffset !== 0
          ? { transform: `translateY(${bobOffset}px)` }
          : undefined
      }
    >
      {pixels.map((p) => (
        <rect
          key={`${p.x}-${p.y}`}
          x={p.x}
          y={p.y}
          width={1}
          height={1}
          fill={p.fill}
        />
      ))}
    </svg>
  );
}

/**
 * Doctor Strange & Scarlet Witch patrolling along the top turquoise border
 * of the Contact Portal card.
 * - Doctor Strange: Eldritch Mandala rune circles + Time Stone green/gold burst.
 * - Scarlet Witch: Chaos Magic hex tendrils + crimson/pink reality ripple.
 */
export function PortalGuardians() {
  const stageRef = useRef<HTMLDivElement>(null);

  // Doctor Strange refs
  const strangePosRef = useRef<HTMLDivElement>(null);
  const strangeBtnRef = useRef<HTMLButtonElement>(null);
  const strangeFlipRef = useRef<HTMLSpanElement>(null);
  const strangeWingsRef = useRef<SVGSVGElement>(null);
  const mandalaOuterRef = useRef<SVGSVGElement>(null);
  const mandalaInnerRef = useRef<SVGSVGElement>(null);
  const strangeSparksRef = useRef<HTMLDivElement>(null);

  // Scarlet Witch refs
  const witchPosRef = useRef<HTMLDivElement>(null);
  const witchBtnRef = useRef<HTMLButtonElement>(null);
  const witchFlipRef = useRef<HTMLSpanElement>(null);
  const witchWingsRef = useRef<SVGSVGElement>(null);
  const chaosWaveRef = useRef<HTMLDivElement>(null);
  const chaosHexRef = useRef<SVGSVGElement>(null);
  const witchOrbsRef = useRef<HTMLDivElement>(null);

  // Fullscreen Sling-Ring Portal Overlay refs (triggered on any Contact link/action click)
  const screenRingWrapRef = useRef<HTMLDivElement>(null);
  const screenOuterRingRef = useRef<SVGSVGElement>(null);
  const screenInnerRingRef = useRef<SVGSVGElement>(null);
  const screenRingTlRef = useRef<gsap.core.Timeline | null>(null);

  // Lifecycle refs
  const strangeBusyRef = useRef(false);
  const witchBusyRef = useRef(false);
  const strangeTlRef = useRef<gsap.core.Timeline | null>(null);
  const witchTlRef = useRef<gsap.core.Timeline | null>(null);
  const strangeBubbleTimerRef = useRef<number | null>(null);
  const witchBubbleTimerRef = useRef<number | null>(null);
  const strangeCastTimerRef = useRef<number | null>(null);
  const witchCastTimerRef = useRef<number | null>(null);
  const contactCastTimerRef = useRef<number | null>(null);

  const patrolRef = useRef({
    initialized: false,
    strangeX: 20,
    strangeDir: 1 as 1 | -1,
    strangePauseUntil: 0,
    strangeHovered: false,
    witchX: 220,
    witchDir: -1 as 1 | -1,
    witchPauseUntil: 0,
    witchHovered: false,
  });

  const globalPaused = useGlobalMotionPaused();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(false);

  const [strangeCast, setStrangeCast] = useState(false);
  const [witchCast, setWitchCast] = useState(false);
  const [strangeFrame, setStrangeFrame] = useState(0);
  const [witchFrame, setWitchFrame] = useState(0);
  const [strangeBubble, setStrangeBubble] = useState<string | null>(null);
  const [witchBubble, setWitchBubble] = useState<string | null>(null);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const motionDisabled = globalPaused || reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timelines = [strangeTlRef.current, witchTlRef.current];
    for (const tl of timelines) {
      if (!tl) continue;
      if (inView && !motionDisabled) {
        tl.resume();
      } else {
        tl.pause();
      }
    }
  }, [inView, motionDisabled]);

  useEffect(() => {
    if (!motionDisabled) {
      if (strangeCastTimerRef.current !== null) {
        window.clearTimeout(strangeCastTimerRef.current);
        strangeCastTimerRef.current = null;
      }
      if (witchCastTimerRef.current !== null) {
        window.clearTimeout(witchCastTimerRef.current);
        witchCastTimerRef.current = null;
      }
      if (contactCastTimerRef.current !== null) {
        window.clearTimeout(contactCastTimerRef.current);
        contactCastTimerRef.current = null;
      }
      return;
    }

    strangeTlRef.current?.kill();
    strangeTlRef.current = null;
    witchTlRef.current?.kill();
    witchTlRef.current = null;
    screenRingTlRef.current?.kill();
    screenRingTlRef.current = null;
    strangeBusyRef.current = false;
    witchBusyRef.current = false;

    if (strangeBtnRef.current) gsap.set(strangeBtnRef.current, { y: 0 });
    if (witchBtnRef.current) gsap.set(witchBtnRef.current, { y: 0 });
    if (screenRingWrapRef.current) {
      gsap.set(screenRingWrapRef.current, { opacity: 0 });
    }
    if (strangeWingsRef.current) {
      gsap.set(strangeWingsRef.current, { scale: 1, opacity: 0.9 });
    }
    if (witchWingsRef.current) {
      gsap.set(witchWingsRef.current, { scale: 1, opacity: 0.9 });
    }
    const hideNodes = [
      mandalaOuterRef.current,
      mandalaInnerRef.current,
      strangeSparksRef.current,
      chaosWaveRef.current,
      chaosHexRef.current,
      witchOrbsRef.current,
    ].filter(Boolean);
    if (hideNodes.length > 0) {
      gsap.set(hideNodes, { opacity: 0 });
    }
  }, [motionDisabled]);

  useEffect(() => {
    return () => {
      strangeTlRef.current?.kill();
      witchTlRef.current?.kill();
      screenRingTlRef.current?.kill();
      if (strangeBubbleTimerRef.current !== null) {
        window.clearTimeout(strangeBubbleTimerRef.current);
      }
      if (witchBubbleTimerRef.current !== null) {
        window.clearTimeout(witchBubbleTimerRef.current);
      }
      if (strangeCastTimerRef.current !== null) {
        window.clearTimeout(strangeCastTimerRef.current);
      }
      if (witchCastTimerRef.current !== null) {
        window.clearTimeout(witchCastTimerRef.current);
      }
      if (contactCastTimerRef.current !== null) {
        window.clearTimeout(contactCastTimerRef.current);
      }
    };
  }, []);

  // Natural independent patrol along the top turquoise border
  useEffect(() => {
    const stage = stageRef.current;
    const strangePos = strangePosRef.current;
    const witchPos = witchPosRef.current;
    const strangeBtn = strangeBtnRef.current;
    const witchBtn = witchBtnRef.current;
    const strangeFlip = strangeFlipRef.current;
    const witchFlip = witchFlipRef.current;
    if (
      !stage ||
      !strangePos ||
      !witchPos ||
      !strangeBtn ||
      !witchBtn ||
      !strangeFlip ||
      !witchFlip
    ) {
      return;
    }

    const getBounds = () => {
      const w = stage.clientWidth || 340;
      const spriteW = strangeBtn.offsetWidth || 56;
      const strangeMin = 8;
      const strangeMax = Math.max(
        strangeMin + 28,
        Math.floor(w * 0.44) - spriteW,
      );
      const witchMax = Math.max(strangeMax + 24, w - spriteW - 8);
      const witchMin = Math.max(strangeMax + 14, Math.floor(w * 0.56));
      return { strangeMin, strangeMax, witchMin, witchMax };
    };

    const p = patrolRef.current;
    const init = getBounds();
    if (!p.initialized) {
      p.strangeX = Math.min(init.strangeMax, 24);
      p.witchX = Math.max(init.witchMin, init.witchMax - 24);
      p.initialized = true;
    } else {
      p.strangeX = Math.max(
        init.strangeMin,
        Math.min(init.strangeMax, p.strangeX),
      );
      p.witchX = Math.max(init.witchMin, Math.min(init.witchMax, p.witchX));
    }

    strangePos.style.transform = `translate3d(${p.strangeX}px, 0px, 0)`;
    witchPos.style.transform = `translate3d(${p.witchX}px, 0px, 0)`;
    strangeFlip.style.transform = `scaleX(${p.strangeDir})`;
    witchFlip.style.transform = `scaleX(${p.witchDir})`;

    if (motionDisabled || !inView) return;

    let rafId = 0;
    let lastTime = performance.now();
    let strangeFrameTimer = 0;
    let witchFrameTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const { strangeMin, strangeMax, witchMin, witchMax } = getBounds();

      // Doctor Strange left-zone patrol
      if (!strangeBusyRef.current && !p.strangeHovered) {
        if (now >= p.strangePauseUntil) {
          p.strangeX += p.strangeDir * 42 * dt;
          if (p.strangeX >= strangeMax) {
            p.strangeX = strangeMax;
            p.strangeDir = -1;
            p.strangePauseUntil = now + 560;
            setStrangeFrame(0);
          } else if (p.strangeX <= strangeMin) {
            p.strangeX = strangeMin;
            p.strangeDir = 1;
            p.strangePauseUntil = now + 560;
            setStrangeFrame(0);
          } else {
            strangeFrameTimer += dt * 1000;
            if (strangeFrameTimer >= 220) {
              strangeFrameTimer = 0;
              setStrangeFrame((prev) => (prev === 0 ? -1 : 0));
            }
          }
          strangePos.style.transform = `translate3d(${p.strangeX}px, 0px, 0)`;
          strangeFlip.style.transform = `scaleX(${p.strangeDir})`;
        }
      }

      // Scarlet Witch right-zone patrol
      if (!witchBusyRef.current && !p.witchHovered) {
        if (now >= p.witchPauseUntil) {
          p.witchX += p.witchDir * 46 * dt;
          if (p.witchX >= witchMax) {
            p.witchX = witchMax;
            p.witchDir = -1;
            p.witchPauseUntil = now + 520;
            setWitchFrame(0);
          } else if (p.witchX <= witchMin) {
            p.witchX = witchMin;
            p.witchDir = 1;
            p.witchPauseUntil = now + 520;
            setWitchFrame(0);
          } else {
            witchFrameTimer += dt * 1000;
            if (witchFrameTimer >= 200) {
              witchFrameTimer = 0;
              setWitchFrame((prev) => (prev === 0 ? -1 : 0));
            }
          }
          witchPos.style.transform = `translate3d(${p.witchX}px, 0px, 0)`;
          witchFlip.style.transform = `scaleX(${p.witchDir})`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [motionDisabled, inView]);

  const showStrangeBubble = useCallback((text: string, durationMs = 1700) => {
    setStrangeBubble(text);
    if (strangeBubbleTimerRef.current !== null) {
      window.clearTimeout(strangeBubbleTimerRef.current);
    }
    strangeBubbleTimerRef.current = window.setTimeout(() => {
      setStrangeBubble(null);
      strangeBubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  const showWitchBubble = useCallback((text: string, durationMs = 1700) => {
    setWitchBubble(text);
    if (witchBubbleTimerRef.current !== null) {
      window.clearTimeout(witchBubbleTimerRef.current);
    }
    witchBubbleTimerRef.current = window.setTimeout(() => {
      setWitchBubble(null);
      witchBubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  // Hover handlers matching LivingNpc
  const handleStrangeMouseEnter = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const p = patrolRef.current;
      const btn = strangeBtnRef.current;
      p.strangeHovered = true;
      if (btn && !strangeBusyRef.current) {
        const r = btn.getBoundingClientRect();
        p.strangeDir = event.clientX < r.left + r.width / 2 ? -1 : 1;
        if (strangeFlipRef.current) {
          strangeFlipRef.current.style.transform = `scaleX(${p.strangeDir})`;
        }
        setStrangeFrame(0);
      }
      if (!strangeBusyRef.current) {
        showStrangeBubble("PORTAL READY!", 1100);
      }
    },
    [showStrangeBubble],
  );

  const handleStrangeMouseLeave = useCallback(() => {
    patrolRef.current.strangeHovered = false;
  }, []);

  const handleWitchMouseEnter = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const p = patrolRef.current;
      const btn = witchBtnRef.current;
      p.witchHovered = true;
      if (btn && !witchBusyRef.current) {
        const r = btn.getBoundingClientRect();
        p.witchDir = event.clientX < r.left + r.width / 2 ? -1 : 1;
        if (witchFlipRef.current) {
          witchFlipRef.current.style.transform = `scaleX(${p.witchDir})`;
        }
        setWitchFrame(0);
      }
      if (!witchBusyRef.current) {
        showWitchBubble("REALITY WARP!", 1100);
      }
    },
    [showWitchBubble],
  );

  const handleWitchMouseLeave = useCallback(() => {
    patrolRef.current.witchHovered = false;
  }, []);

  // Doctor Strange Click: Eldritch Mandala & Time Stone Magic
  const handleStrangeClick = useCallback(() => {
    if (strangeBusyRef.current) return;

    showStrangeBubble("BY THE VISHANTI!", 1800);

    if (motionDisabled) {
      setStrangeCast(true);
      if (strangeCastTimerRef.current !== null) {
        window.clearTimeout(strangeCastTimerRef.current);
      }
      strangeCastTimerRef.current = window.setTimeout(() => {
        strangeCastTimerRef.current = null;
        setStrangeCast(false);
      }, 1000);
      return;
    }

    const btn = strangeBtnRef.current;
    const wings = strangeWingsRef.current;
    const outer = mandalaOuterRef.current;
    const inner = mandalaInnerRef.current;
    const sparks = strangeSparksRef.current;
    if (!btn || !wings || !outer || !inner || !sparks) return;

    strangeBusyRef.current = true;
    strangeTlRef.current?.kill();
    const sparkNodes = sparks.querySelectorAll<HTMLElement>("[data-sspark]");

    const tl = gsap.timeline({
      onComplete: () => {
        strangeTlRef.current = null;
        strangeBusyRef.current = false;
        patrolRef.current.strangePauseUntil = performance.now() + 250;
        setStrangeCast(false);
        gsap.set(wings, { scale: 1, opacity: 0.9 });
        gsap.set([outer, inner, sparks], { opacity: 0, rotation: 0 });
      },
    });
    strangeTlRef.current = tl;

    tl.call(() => setStrangeCast(true))
      .to(btn, { y: -8, duration: 0.28, ease: "power2.out" })
      .to(
        wings,
        { scale: 1.28, opacity: 1, duration: 0.28, ease: "back.out(1.6)" },
        "<",
      )
      .fromTo(
        outer,
        { opacity: 0, scale: 0.45, rotation: 0 },
        { opacity: 1, scale: 1.05, rotation: 180, duration: 0.65, ease: "power2.out" },
        "<",
      )
      .fromTo(
        inner,
        { opacity: 0, scale: 0.4, rotation: 0 },
        { opacity: 1, scale: 1, rotation: -180, duration: 0.65, ease: "power2.out" },
        "<0.06",
      )
      .to(outer, { rotation: 360, duration: 0.75, ease: "none" })
      .to(inner, { rotation: -360, duration: 0.75, ease: "none" }, "<")
      .to(
        wings,
        { scale: 1.18, duration: 0.24, repeat: 2, yoyo: true, ease: "sine.inOut" },
        "<",
      )
      .fromTo(
        sparks,
        { opacity: 1 },
        { opacity: 0, duration: 0.55, ease: "power2.out" },
        "<0.1",
      )
      .fromTo(
        sparkNodes,
        { x: 0, y: 0 },
        {
          x: (i) => STRANGE_SPARKS[i]?.x ?? 0,
          y: (i) => STRANGE_SPARKS[i]?.y ?? -16,
          duration: 0.52,
          ease: "power2.out",
        },
        "<",
      )
      .to([outer, inner], {
        opacity: 0,
        scale: 0.75,
        duration: 0.28,
        ease: "power2.in",
      })
      .to(wings, { scale: 1, opacity: 0.9, duration: 0.28, ease: "power2.inOut" }, "<")
      .to(btn, { y: 0, duration: 0.28, ease: "power2.inOut" }, "<");
  }, [motionDisabled, showStrangeBubble]);

  // Scarlet Witch Click: Chaos Magic Hex Bolts & Reality Ripple
  const handleWitchClick = useCallback(() => {
    if (witchBusyRef.current) return;

    showWitchBubble("CHAOS MAGIC!", 1800);

    if (motionDisabled) {
      setWitchCast(true);
      if (witchCastTimerRef.current !== null) {
        window.clearTimeout(witchCastTimerRef.current);
      }
      witchCastTimerRef.current = window.setTimeout(() => {
        witchCastTimerRef.current = null;
        setWitchCast(false);
      }, 1000);
      return;
    }

    const btn = witchBtnRef.current;
    const wings = witchWingsRef.current;
    const wave = chaosWaveRef.current;
    const hex = chaosHexRef.current;
    const orbs = witchOrbsRef.current;
    if (!btn || !wings || !wave || !hex || !orbs) return;

    witchBusyRef.current = true;
    witchTlRef.current?.kill();
    const orbNodes = orbs.querySelectorAll<HTMLElement>("[data-worb]");

    const tl = gsap.timeline({
      onComplete: () => {
        witchTlRef.current = null;
        witchBusyRef.current = false;
        patrolRef.current.witchPauseUntil = performance.now() + 250;
        setWitchCast(false);
        gsap.set(wings, { scale: 1, opacity: 0.9 });
        gsap.set([wave, hex, orbs], { opacity: 0 });
      },
    });
    witchTlRef.current = tl;

    tl.call(() => setWitchCast(true))
      .to(btn, { y: -9, duration: 0.26, ease: "power2.out" })
      .to(
        wings,
        { scale: 1.32, opacity: 1, duration: 0.26, ease: "back.out(1.6)" },
        "<",
      )
      .fromTo(
        hex,
        { opacity: 0, scale: 0.65 },
        { opacity: 1, scale: 1.08, duration: 0.24, ease: "power2.out" },
        "<0.05",
      )
      .fromTo(
        wave,
        { opacity: 0.95, scale: 0.45 },
        { opacity: 0, scale: 2.1, duration: 0.72, ease: "power2.out" },
        "<",
      )
      .fromTo(
        orbs,
        { opacity: 1 },
        { opacity: 0, duration: 0.68, ease: "power1.out" },
        "<",
      )
      .fromTo(
        orbNodes,
        { x: 0, y: 0 },
        {
          x: (i) => WITCH_ORBS[i]?.x ?? 0,
          y: (i) => WITCH_ORBS[i]?.y ?? -18,
          duration: 0.65,
          ease: "power2.out",
        },
        "<",
      )
      .to(hex, {
        scale: 1.18,
        duration: 0.22,
        repeat: 2,
        yoyo: true,
        ease: "sine.inOut",
      })
      .to(
        wings,
        { scale: 1.18, duration: 0.22, repeat: 2, yoyo: true, ease: "sine.inOut" },
        "<",
      )
      .to(hex, { opacity: 0, scale: 0.85, duration: 0.24, ease: "power2.in" })
      .to(wings, { scale: 1, opacity: 0.9, duration: 0.28, ease: "power2.inOut" }, "<")
      .to(btn, { y: 0, duration: 0.28, ease: "power2.inOut" }, "<");
  }, [motionDisabled, showWitchBubble]);

  // Fullscreen Doctor Strange Sling-Ring Portal Effect
  const triggerScreenSlingRing = useCallback(() => {
    if (motionDisabled) return;
    const wrap = screenRingWrapRef.current;
    const outer = screenOuterRingRef.current;
    const inner = screenInnerRingRef.current;
    if (!wrap || !outer || !inner) return;

    screenRingTlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        screenRingTlRef.current = null;
        gsap.set(wrap, { opacity: 0 });
      },
    });
    screenRingTlRef.current = tl;

    tl.set(wrap, { opacity: 1 })
      .fromTo(
        outer,
        { opacity: 0, scale: 0.25, rotation: 0 },
        {
          opacity: 1,
          scale: 1,
          rotation: 160,
          duration: 0.42,
          ease: "power2.out",
        },
      )
      .fromTo(
        inner,
        { opacity: 0, scale: 0.2, rotation: 0 },
        {
          opacity: 1,
          scale: 1.05,
          rotation: -180,
          duration: 0.45,
          ease: "power2.out",
        },
        "<0.04",
      )
      .to(outer, {
        scale: 1.18,
        rotation: 290,
        opacity: 0,
        duration: 0.65,
        ease: "power2.inOut",
      })
      .to(
        inner,
        {
          scale: 1.24,
          rotation: -320,
          opacity: 0,
          duration: 0.65,
          ease: "power2.inOut",
        },
        "<",
      );
  }, [motionDisabled]);

  // Listen to any Contact link / CTA / Copy click inside `#contact`
  useEffect(() => {
    const contactSection = document.getElementById("contact");
    if (!contactSection) return;

    const onContactAction = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest("a[href], button");
      if (!interactive) return;
      if (
        interactive.id === "npc-dr-strange" ||
        interactive.id === "npc-scarlet-witch"
      ) {
        return;
      }

      const rawLabel =
        interactive.textContent?.trim().split(/\s+/).slice(0, 2).join(" ") ||
        "PORTAL";
      const shortTag = rawLabel.toUpperCase().slice(0, 14);

      triggerScreenSlingRing();

      if (!motionDisabled) {
        strangeBusyRef.current = false;
        witchBusyRef.current = false;
        handleStrangeClick();
        handleWitchClick();
      } else {
        setStrangeCast(true);
        setWitchCast(true);
        if (contactCastTimerRef.current !== null) {
          window.clearTimeout(contactCastTimerRef.current);
        }
        contactCastTimerRef.current = window.setTimeout(() => {
          contactCastTimerRef.current = null;
          setStrangeCast(false);
          setWitchCast(false);
        }, 900);
      }

      showStrangeBubble(`PORTAL: ${shortTag}`, 1900);
      showWitchBubble("HEX CONNECTED!", 1900);
    };

    contactSection.addEventListener("click", onContactAction);
    return () => contactSection.removeEventListener("click", onContactAction);
  }, [
    handleStrangeClick,
    handleWitchClick,
    motionDisabled,
    showStrangeBubble,
    showWitchBubble,
    triggerScreenSlingRing,
  ]);

  return (
    <div
      ref={stageRef}
      id="contact-mages-stage"
      className="pointer-events-none absolute -top-14 inset-x-0 h-14 z-20"
    >
      {/* Fullscreen Doctor Strange Sling-Ring Portal Overlay (triggered by Contact links) */}
      {isClient &&
        createPortal(
          <div
            ref={screenRingWrapRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center opacity-0"
          >
            <div className="relative flex items-center justify-center w-[min(86vw,540px)] h-[min(86vw,540px)]">
              <svg
                ref={screenOuterRingRef}
                viewBox="0 0 240 240"
                className="absolute inset-0 w-full h-full drop-shadow-[0_0_24px_rgba(255,184,77,0.9)]"
              >
                <circle
                  cx="120"
                  cy="120"
                  r="110"
                  fill="none"
                  stroke="#FFB84D"
                  strokeWidth="4"
                  strokeDasharray="16 8"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="98"
                  fill="none"
                  stroke="#FFE66D"
                  strokeWidth="2"
                  strokeDasharray="6 10"
                />
                <rect
                  x="42"
                  y="42"
                  width="156"
                  height="156"
                  fill="none"
                  stroke="#FFB84D"
                  strokeOpacity="0.85"
                  strokeWidth="2"
                />
              </svg>
              <svg
                ref={screenInnerRingRef}
                viewBox="0 0 240 240"
                className="absolute inset-0 w-full h-full drop-shadow-[0_0_18px_rgba(140,233,154,0.65)]"
              >
                <rect
                  x="48"
                  y="48"
                  width="144"
                  height="144"
                  transform="rotate(45 120 120)"
                  fill="none"
                  stroke="#FFE66D"
                  strokeWidth="2.5"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="62"
                  fill="none"
                  stroke="#FF6B6B"
                  strokeOpacity="0.8"
                  strokeWidth="2.5"
                  strokeDasharray="10 6"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="42"
                  fill="none"
                  stroke="#8CE99A"
                  strokeOpacity="0.8"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>,
          document.body,
        )}
      {/* Doctor Strange (Left Patrol Zone) */}
      <div
        ref={strangePosRef}
        className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
      >
        {strangeBubble && (
          <span
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-midnight-navy text-sunset-orange border-2 border-sunset-orange px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase shadow-[2px_2px_0_0_var(--rpg-shadow-color)]"
          >
            {strangeBubble}
          </span>
        )}

        <button
          ref={strangeBtnRef}
          id="npc-dr-strange"
          type="button"
          onMouseEnter={handleStrangeMouseEnter}
          onMouseLeave={handleStrangeMouseLeave}
          onClick={handleStrangeClick}
          aria-label="Doctor Strange patrolling the portal border — click to cast Eldritch Mandala magic"
          className="pointer-events-auto relative flex items-end justify-center w-14 h-14 cursor-pointer bg-transparent border-0 p-0 transition-[filter] duration-150 hover:drop-shadow-[0_0_8px_rgba(255,184,77,0.85)] focus-visible:outline-2 focus-visible:outline-pixel-yellow focus-visible:outline-offset-2"
        >
          {/* Outer Eldritch Mandala */}
          <svg
            ref={mandalaOuterRef}
            viewBox="0 0 80 80"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 w-20 h-20 opacity-0 drop-shadow-[0_0_10px_rgba(255,184,77,0.85)]"
          >
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="#FFB84D"
              strokeWidth="2.5"
              strokeDasharray="8 4"
            />
            <rect
              x="16"
              y="16"
              width="48"
              height="48"
              fill="none"
              stroke="#FFE66D"
              strokeWidth="1.75"
            />
          </svg>

          {/* Inner Rotating Rune Square */}
          <svg
            ref={mandalaInnerRef}
            viewBox="0 0 80 80"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 w-20 h-20 opacity-0 drop-shadow-[0_0_8px_rgba(140,233,154,0.65)]"
          >
            <rect
              x="21"
              y="21"
              width="38"
              height="38"
              transform="rotate(45 40 40)"
              fill="none"
              stroke="#FFB84D"
              strokeWidth="2"
            />
            <circle
              cx="40"
              cy="40"
              r="14"
              fill="none"
              stroke="#8CE99A"
              strokeWidth="1.75"
            />
          </svg>

          <div
            ref={strangeSparksRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 opacity-0"
          >
            {STRANGE_SPARKS.map((spark) => (
              <span
                key={spark.id}
                data-sspark
                className={`absolute w-1.5 h-1.5 ${spark.color}`}
              />
            ))}
          </div>

          <span ref={strangeFlipRef} className="npc-sprite-flip relative">
            {/* Pixel-art Eldritch Mystical Wings */}
            <svg
              ref={strangeWingsRef}
              viewBox="0 0 28 16"
              shapeRendering="crispEdges"
              aria-hidden="true"
              style={{ transformOrigin: "center bottom" }}
              className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-22 h-13 opacity-90 drop-shadow-[0_0_6px_rgba(255,184,77,0.65)]"
            >
              {/* Left wing */}
              <rect x="0" y="2" width="4" height="2" fill="#FFB84D" />
              <rect x="1" y="4" width="6" height="2" fill="#FFE66D" />
              <rect x="3" y="6" width="6" height="2" fill="#FF6B6B" />
              <rect x="5" y="8" width="5" height="2" fill="#FFB84D" />
              <rect x="7" y="10" width="3" height="2" fill="#8CE99A" />
              {/* Right wing */}
              <rect x="24" y="2" width="4" height="2" fill="#FFB84D" />
              <rect x="21" y="4" width="6" height="2" fill="#FFE66D" />
              <rect x="19" y="6" width="6" height="2" fill="#FF6B6B" />
              <rect x="18" y="8" width="5" height="2" fill="#FFB84D" />
              <rect x="18" y="10" width="3" height="2" fill="#8CE99A" />
            </svg>
            <MagePixelSprite
              mage="strange"
              casting={strangeCast}
              bobOffset={strangeFrame}
              className="relative z-10 w-14 h-14"
            />
          </span>
        </button>
      </div>

      {/* Scarlet Witch (Right Patrol Zone) */}
      <div
        ref={witchPosRef}
        className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
      >
        {witchBubble && (
          <span
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-midnight-navy text-candy-pink border-2 border-coral-red px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase shadow-[2px_2px_0_0_var(--rpg-shadow-color)]"
          >
            {witchBubble}
          </span>
        )}

        <button
          ref={witchBtnRef}
          id="npc-scarlet-witch"
          type="button"
          onMouseEnter={handleWitchMouseEnter}
          onMouseLeave={handleWitchMouseLeave}
          onClick={handleWitchClick}
          aria-label="Scarlet Witch patrolling the portal border — click to unleash Chaos Magic"
          className="pointer-events-auto relative flex items-end justify-center w-14 h-14 cursor-pointer bg-transparent border-0 p-0 transition-[filter] duration-150 hover:drop-shadow-[0_0_8px_rgba(255,107,107,0.85)] focus-visible:outline-2 focus-visible:outline-pixel-yellow focus-visible:outline-offset-2"
        >
          {/* Chaos Reality Ripple */}
          <div
            ref={chaosWaveRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-coral-red bg-coral-red/20 opacity-0 shadow-[0_0_14px_rgba(255,107,107,0.8)]"
          />

          {/* Chaos Magic Hex Tendrils */}
          <svg
            ref={chaosHexRef}
            viewBox="0 0 80 80"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 w-20 h-20 opacity-0 drop-shadow-[0_0_10px_rgba(247,131,172,0.9)]"
          >
            <path
              d="M14 48 Q6 32 18 18 Q28 28 22 42 M66 48 Q74 32 62 18 Q52 28 58 42"
              fill="none"
              stroke="#FF6B6B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M18 46 Q12 32 20 22 M62 46 Q68 32 60 22"
              fill="none"
              stroke="#F783AC"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle
              cx="18"
              cy="20"
              r="4"
              fill="#F783AC"
              stroke="#FFF4DC"
              strokeWidth="1"
            />
            <circle
              cx="62"
              cy="20"
              r="4"
              fill="#F783AC"
              stroke="#FFF4DC"
              strokeWidth="1"
            />
          </svg>

          <div
            ref={witchOrbsRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 opacity-0"
          >
            {WITCH_ORBS.map((orb) => (
              <span
                key={orb.id}
                data-worb
                className={`absolute w-2 h-2 rounded-xs ${orb.color}`}
              />
            ))}
          </div>

          <span ref={witchFlipRef} className="npc-sprite-flip relative">
            {/* Pixel-art Chaos Magic Scarlet Wings */}
            <svg
              ref={witchWingsRef}
              viewBox="0 0 28 16"
              shapeRendering="crispEdges"
              aria-hidden="true"
              style={{ transformOrigin: "center bottom" }}
              className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-22 h-13 opacity-90 drop-shadow-[0_0_6px_rgba(247,131,172,0.7)]"
            >
              {/* Left wing */}
              <rect x="0" y="1" width="3" height="2" fill="#F783AC" />
              <rect x="1" y="3" width="6" height="2" fill="#FF6B6B" />
              <rect x="2" y="5" width="7" height="2" fill="#C92A2A" />
              <rect x="4" y="7" width="6" height="2" fill="#F783AC" />
              <rect x="6" y="9" width="4" height="2" fill="#FF6B6B" />
              {/* Right wing */}
              <rect x="25" y="1" width="3" height="2" fill="#F783AC" />
              <rect x="21" y="3" width="6" height="2" fill="#FF6B6B" />
              <rect x="19" y="5" width="7" height="2" fill="#C92A2A" />
              <rect x="18" y="7" width="6" height="2" fill="#F783AC" />
              <rect x="18" y="9" width="4" height="2" fill="#FF6B6B" />
            </svg>
            <MagePixelSprite
              mage="witch"
              casting={witchCast}
              bobOffset={witchFrame}
              className="relative z-10 w-14 h-14"
            />
          </span>
        </button>
      </div>
    </div>
  );
}
