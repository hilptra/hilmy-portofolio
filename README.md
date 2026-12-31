# Hilmy Putra — Pixel RPG Portfolio

An interactive single-route (`/`) personal portfolio built with Next.js App Router, React, TypeScript, Tailwind CSS, GSAP, and Three.js, styled as a retro Pixel RPG world.

## Overview

The portfolio presents Hilmy Putra's background, technical stack, selected projects, professional journey, activities, certifications, and contact channels as eight connected realms on `/`.

Two themes and two languages are supported with persistent preferences:

- **Themes:** Midnight Fantasy (**Dark**) and Pastel Candy Fantasy (**Pink**)
- **Languages:** English (**EN**) and Indonesian (**ID**)

## Eight Realms (`/`)

| # | Section | Realm | Purpose & Functionality |
|---|---|---|---|
| 1 | `home` | Sky Sanctuary | Hero introduction, role typewriter, CTA links, Hero Sprites modal, Motion On/Off toggle, and interactive 8-island `WorldMapArchipelago` |
| 2 | `about` | Lore Village | Player Status card, `AboutCharacterCard` with WebGL Liquid Blob portrait reveal, engineering principles, and Spider-Man NPC stage |
| 3 | `expertise` | Arcane Workshop | Filterable Developer Inventory and Item Inspector with Deadpool NPC stage |
| 4 | `work` | Project Archipelago | Selected project showcase cards, previous/next detail modal, and Thor & Hulk patrol stage |
| 5 | `journey` | Forest Trail | Interactive questline timeline, `ScrollTrigger` progress rail, expandable milestones, and Captain America & Black Panther stage |
| 6 | `activity` | Lantern Plaza | Horizontal scroll-synced milestone catalog with sticky backdrop and Ant-Man & Wasp stage |
| 7 | `certification` | Crystal Archive | Learning & certification catalog modal and Vision & Loki stage |
| 8 | `contact` | Warp Portal | Direct contact channels, copy-email interaction, and Doctor Strange & Scarlet Witch portal stage |

## Technology Stack

### Frontend

![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white&labelColor=171B35)
![React](https://img.shields.io/badge/React-19.3.1-087EA4?style=for-the-badge&logo=react&logoColor=white&labelColor=171B35)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=171B35)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=171B35)

### Animation & Graphics

![GSAP](https://img.shields.io/badge/GSAP-3.15.1-88CE02?style=for-the-badge&logo=greensock&logoColor=white&labelColor=171B35)
![Three.js](https://img.shields.io/badge/Three.js-0.188.0-000000?style=for-the-badge&logo=threedotjs&logoColor=white&labelColor=171B35)

### Backend & AI

![Node.js](https://img.shields.io/badge/Node.js-24.18.0-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=171B35)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-%40google%2Fgenai%203.12.0-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white&labelColor=171B35)
![Upstash Redis](https://img.shields.io/badge/Upstash%20Redis-1.41.1-00E9A3?style=for-the-badge&logo=upstash&logoColor=white&labelColor=171B35)
![Upstash Ratelimit](https://img.shields.io/badge/Upstash%20Ratelimit-2.2.4-00E9A3?style=for-the-badge&logo=upstash&logoColor=white&labelColor=171B35)

### Development Tools

![pnpm](https://img.shields.io/badge/pnpm-12.26.0-F69220?style=for-the-badge&logo=pnpm&logoColor=white&labelColor=171B35)
![ESLint](https://img.shields.io/badge/ESLint-10.17.0-4B32C3?style=for-the-badge&logo=eslint&logoColor=white&labelColor=171B35)
![Git](https://img.shields.io/badge/Git-Version%20Control-F05032?style=for-the-badge&logo=git&logoColor=white&labelColor=171B35)

Verified against installed project dependencies:

| Category | Technology | Installed Version |
|---|---|---|
| Framework | Next.js (App Router, Turbopack) | `16.5.3` |
| UI Library | React / React DOM | `19.3.1` |
| Language | TypeScript (`strict: true`) | `5.9.3` |
| Styling | Tailwind CSS (`@tailwindcss/turbopack`) | `4.3.3` |
| Scroll & Choreography | GSAP + `@gsap/react` | `3.15.1` / `2.1.2` |
| WebGL / Fluid Shader | Three.js | `0.188.0` |
| AI SDK | `@google/genai` | `3.12.0` |
| Rate Limiting | `@upstash/redis` + `@upstash/ratelimit` | `1.41.1` / `2.2.4` |
| Runtime & Tooling | Node.js / pnpm / ESLint | `v24.18.0` / `12.26.0` / `10.17.0` |

## Completed Feature Inventory

- **Interactive Voxel World & World Map:** Eight realms connected via `WorldMapArchipelago` and lazy-loaded `WorldMapModal` with keyboard/Escape navigation.
- **RPG Exploration & Persistence:** Realm discovery, XP, quests, `realm-explorer` achievement, and hidden collectibles persisted to `localStorage` (`hilmy_rpg_progress_v1`) with deterministic reconciliation.
- **NPC Characters & Stage Animations:** Section-specific Marvel pixel-art NPC stages with viewport-gated `IntersectionObserver` + `requestAnimationFrame` loops, hover reactions, and speech bubbles.
- **Developer Inventory & Project Modals:** Filterable tech explorer (`#expertise`) and project showcase with detail modal + prev/next navigation (`#work`).
- **Journey, Activity & Certification Catalogs:** Scroll-linked quest rail (`#journey`), sticky horizontal milestone runway (`#activity`), and certification archive (`#certification`).
- **Custom Cursor & Interaction System:** Native cursor preserved alongside `RpgInteractiveCursor` (contextual labels, 8-node trail, target-attached 4-corner morph frame), `PixelSlashCursor`, `useRpgTilt` (3D card tilt), and `useRpgMagnetic`.
- **Liquid Blob WebGL Simulation:** Interactive Stable Fluids + GLSL organic reveal/ripple/refraction portrait effect (`RpgLiquidBlob`) with analytical SDF fallback.
- **Pixel Guide AI Companion:** Floating assistant trigger (`AssistantCompanion`) and lazy-loaded chat/translation dialog (`AssistantDialog`) backed by `/api/assistant/chat` and `/api/assistant/translate` *(live Gemini & Upstash Redis responses require production credentials and were not verified against live external services locally)*.
- **Accessibility & Motion Controls:** Full keyboard navigation, visible focus rings, global **Motion Off** toggle, and `prefers-reduced-motion` support.

## Architecture Overview

### A. Application Architecture
- Single-route Next.js App Router entry (`src/app/(rpg)/page.tsx`) wrapped by `src/app/layout.tsx` and `src/app/(rpg)/layout.tsx`.
- Heavy modules (`WorldMapModal`, `AssistantDialog`, `SpriteSheetModal`, `RpgLiquidBlob`) are dynamically imported with `ssr: false` to keep the initial JS bundle small.

### B. State Management
- **External Stores (`useSyncExternalStore`):** `src/lib/rpg/exploration-store.ts`, `src/lib/i18n/locale-store.ts`, `src/lib/theme/theme-store.ts`, and `src/lib/motion/global-motion.ts`.
- **Granular Context Isolation (`src/components/rpg/rpg-exploration-provider.tsx`):** Splits `RpgExplorationActionsContext`, `RpgActiveSectionStoreContext` (`useIsRealmActive`), `RpgExplorationStateContext`, and isolated `ExplorationFeedbackOverlay` (toasts & warp pulse) so scroll-driven active-realm changes do not unnecessarily re-render static header controls or unrelated consumers.

### C. Motion and Interaction
- **GSAP & `ScrollTrigger` (`src/lib/motion/gsap.ts`):** Configured with `ignoreMobileResize: true`; powers `ScrollReveal` one-time assemblies, `useHeroScrollTransformation`, and `JourneyTimeline` progress rail.
- **Reusable Motion & NPC Hooks:** `useRpgTilt` (`src/components/rpg/motion/use-rpg-tilt.ts`), `useRpgMagnetic` (`src/components/rpg/motion/use-rpg-magnetic.ts`), and `useStageInView` / `useSpriteBubble` (`src/components/pixel-sprites/use-stage-lifecycle.ts`).
- **Cursor System:** `RpgInteractiveCursor` (`src/components/rpg/cursor/rpg-interactive-cursor.tsx`), `PixelSlashCursor` (`src/components/effects/pixel-slash-cursor.tsx`), and `cursor-sync.ts`.

### D. Liquid Blob and WebGL
- `AboutCharacterCard` (`src/components/about/about-character-card.tsx`) idle-preloads the `RpgLiquidBlob` chunk via `requestIdleCallback` after `load` (when visible and motion is enabled) without mounting the component or creating a WebGL context until the portrait approaches the viewport.
- GLSL shaders (`VERTEX_SHADER`, `FLUID_COMPOSITE_SHADER`, `FALLBACK_SDF_SHADER`) live in `src/components/rpg/about/rpg-liquid-shaders.ts`, separated from the WebGL/FBO lifecycle in `src/components/rpg/about/rpg-liquid-blob.tsx` and fluid simulation in `src/components/rpg/about/rpg-fluid-sim.ts`.

### E. AI Backend
- **Endpoints:** `src/app/api/assistant/chat/route.ts` (NDJSON streaming via `@google/genai`) and `src/app/api/assistant/translate/route.ts` (batch translation).
- **Shared Security Preflight (`src/lib/ai/preflight-assistant-request.ts`):** Enforces `application/json` (`415`), `Content-Length` & body size limits (`400`), schema validation (`src/lib/ai/validation.ts`), fail-closed trusted IP resolution (`src/lib/ai/identity.ts`), HMAC-SHA256 identity hashing, and Upstash Redis distributed rate limiting (`429`/`503`).

## Performance Optimization History (Phases 11.67–11.72)

- **Phase 11.67:** Comprehensive production baseline benchmark (CDP).
- **Phase 11.68:** Deep Chrome Tracing bottleneck investigation (isolated `40 FPS` Hero Idle as a post-load sampling artifact; steady-state Hero Idle confirmed at `~60.2–60.3 FPS`).
- **Phase 11.69:** Scroll-state rendering isolation in `RpgExplorationProvider`, `SiteHeader`, `RealmLandmarkBadge`, and `FloatingIronMan`.
- **Phase 11.70:** `ScrollTrigger` runtime optimization (removed redundant initial `JourneyTimeline` refresh, deduplicated threshold computation, debounced subsequent `MilestoneCatalog` resize refreshes).
- **Phase 11.71:** Idle preload for Three.js / `RpgLiquidBlob` (cut scroll `EvaluateScript` by ~82.5% and scroll Long Tasks by ~52.5% without creating a WebGL context during idle).
- **Phase 11.72 & 11.78 Final Regression Check (Local CDP Measurements — Not Lighthouse):**
  - **Desktop (`1440×900`, cold cache):** LCP `~1020 ms`, CLS `0`, approximate TBT `739 ms`, total cold transfer `~752.9 KB` (including idle-preloaded Three.js chunk).
  - **Mobile (`390×844`, `dpr: 2`, cold cache):** LCP `~992 ms`, CLS `0.0013`, approximate TBT `711 ms`.
  - *Note:* These values are local headless Chrome CDP measurements (TBT is approximated from Long Tasks > 50 ms) and naturally vary slightly across cold-cache runs.

## Code Quality Improvement History (Phases 11.73–11.78)

- **Phase 11.73:** Comprehensive read-only code quality & architecture audit.
- **Phase 11.74:** Extracted shared AI API preflight helper (`src/lib/ai/preflight-assistant-request.ts`).
- **Phase 11.75:** Added 18 deterministic unit tests using Node.js built-in `node:test` (`pnpm test`) with zero third-party test dependencies.
- **Phase 11.76:** Extracted GLSL shaders into `src/components/rpg/about/rpg-liquid-shaders.ts`.
- **Phase 11.77:** Extracted `useStageInView` and `useSpriteBubble` into `src/components/pixel-sprites/use-stage-lifecycle.ts`, removing ~220 lines of duplicated boilerplate across all five multi-character NPC stages.
- **Phase 11.78:** Final internal code quality, architecture, and runtime regression QA.

### Internal Audit Scorecard (Phase 11.78)

*Internal engineering audit assessments (not externally certified scores):*

- **Clean Code:** `8.5 / 10`
- **Maintainability:** `8.5 / 10`
- **Scalability:** `8.5 / 10`
- **Architecture:** `9.0 / 10`
- **Reusability:** `8.5 / 10`
- **Type Safety:** `9.5 / 10`
- **React/Next.js Practices:** `9.0 / 10`
- **Reliability:** `9.0 / 10`
- **Security:** `9.0 / 10`
- **Testability:** `7.5 / 10`

## Testing & Validation

### Available Commands

| Command | Validates |
|---|---|
| `pnpm test` | Runs 18 automated unit tests (`5` suites) via Node.js `node:test` (`18 passed, 0 failed, 0 skipped`) |
| `pnpm lint` | Runs ESLint (`eslint-config-next` core-web-vitals + TypeScript) |
| `pnpm exec tsc --noEmit` | Runs strict TypeScript type checking |
| `git diff --check` | Checks for whitespace/patch issues |
| `pnpm build` | Builds the Next.js production bundle |

### Automated Unit Test Coverage (`tests/`)
- `tests/rpg/exploration-store.test.ts` — quest reconciliation, XP caps, `localStorage` schema recovery, cross-tab `storage` events.
- `tests/ai/validation.test.ts` — chat & translation payload validation, size limits, injection/unknown-key rejection.
- `tests/ai/identity.test.ts` — fail-closed IP resolution, Vercel/proxy header normalization, session ID validation, HMAC-SHA256 hashing.
- `tests/ai/preflight-assistant-request.test.ts` — Content-Type/length checks, mocked rate-limit `429`/`503`/`500` mapping, `rateLimitMs`.

### Runtime QA Coverage (Phase 11.78)
Verified on production build (`HeadlessChrome/159.0.0.0`, GPU enabled) across all 8 realms, 8 responsive viewports (`320` to `1920` px wide), navigation & modal states, RPG progression, theme/EN-ID switching, custom cursor & 3D tilt, Liquid Blob WebGL, `prefers-reduced-motion`, and console/network error audits.

## Known Limitations

- Live Google Gemini API responses were not verified with production credentials.
- Live Upstash Redis rate limiting was not verified against a live Redis instance.
- Forced `webglcontextlost` restoration / SDF fallback switching was not manually triggered in browser QA.
- Dedicated React DOM/hook automated tests (e.g., for `useStageInView` / `useSpriteBubble`) are not present without a DOM testing library.
- Lighthouse CLI scores were not measured (`lighthouse` is not installed).

## Getting Started

### Prerequisites
- Node.js `v24.18.0` (or Node 24 LTS)
- pnpm `12.26.0`
- Git

### Environment Variables
For AI Assistant features, configure server-side variables in `.env.local` (see `.env.example`; never commit secrets or prefix with `NEXT_PUBLIC_`):
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `RATE_LIMIT_HASH_SECRET`

### Local Development
```bash
pnpm install
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

For local production testing:
```bash
pnpm build
pnpm start
```

## Project Structure

```text
hilmy-portfolio/
├── public/
│   └── images/
├── src/
│   ├── app/            # Next.js App Router, layouts, globals.css, AI API routes
│   ├── components/     # Realm sections, RPG HUD, NPC stages, Liquid Blob, cursor
│   ├── data/           # Portfolio content, projects, quests, i18n (EN/ID)
│   ├── lib/            # AI preflight/validation/identity, stores, GSAP config
│   └── styles/         # Pixel RPG theme & component CSS (rpg.css)
├── tests/              # Node.js native test runner suites & path loader
├── AGENTS.md
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Featured Projects

- **Gamevo Store** — Game top-up platform ([Live Website](https://gamevo-store.vercel.app/))
- **City Library** — Library information and catalog application ([Live Website](https://hilmy.alwaysdata.net/?source=hilmy-portfolio))
- **Pakelagi** — Preloved fashion catalog platform ([Live Website](https://pakelagi.vercel.app/))
- **Personal Portfolio** — This interactive Pixel RPG portfolio

## About Me

**Hilmy Putra** — Full-Stack Developer
Information Systems student at Universitas Bina Sarana Informatika.

- GitHub: [@hilptra](https://github.com/hilptra)
- LinkedIn: [Hilmy Putra](https://www.linkedin.com/in/hilmy-putra/)
- Instagram: [@hilmyyptra](https://www.instagram.com/hilmyyptra/)
- Email: [hilmyp70@gmail.com](mailto:hilmyp70@gmail.com)

## License

This repository contains personal portfolio code and assets. Unless explicitly stated otherwise, original project assets and design materials are not licensed for redistribution or commercial reuse.
