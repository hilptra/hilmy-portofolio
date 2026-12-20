# AGENTS.md — Hilmy Putra Portfolio

This file defines the engineering, design, and delivery standards for this repository.
Read it before auditing, planning, or changing code. These rules apply to every phase
unless a more specific, user-approved task instruction narrows the scope.

---

## 1. Project Identity

**Project:** Hilmy Putra — Personal Portfolio  
**Positioning:** Creative Technologist — Creative Thinking × Thoughtful Design × Solid Engineering.  
**Art Direction:** **Experimental Editorial — Hybrid Creative Technologist Portfolio**

This is a personal portfolio that should feel like an experimental, characterful publication
of a creative technologist—not a creative agency, SaaS landing page, or generic developer template.

### Product principles

1. **Design excellence:** original art direction, strong visual hierarchy, thoughtful
   interaction, and a coherent visual identity.
2. **Engineering excellence:** professional best practices, clean code, appropriate
   architecture, type safety, scalability, and maintainability.
3. **Performance excellence:** fast loading, responsive interaction, efficient rendering,
   and a high-quality experience across devices.

Do not sacrifice one pillar unnecessarily to improve another. Explain trade-offs when
they materially affect the result.

## 2. Non-Negotiable: Originality and Anti-AI-Slop

The portfolio must not look or read like a generic AI-generated template.

### Avoid

- Generic developer portfolio layouts or easily recognizable landing page templates.
- Repetitive grids of identical rounded cards without a clear information purpose.
- Decorative gradients, excessive glassmorphism, glow, neon effects, and heavy shadows.
- Decorative elements that do not support meaning, hierarchy, or interaction.
- Excessive pill shapes, oversized headings without typographic intent, and arbitrary
  floating badges.
- Unnecessary scroll effects, cursor gimmicks, parallax, or motion added only to appear
  impressive.
- Generic copy such as “passionate developer crafting innovative solutions”.
- Invented metrics, testimonials, clients, project outcomes, experience, credentials,
  or personal details.

### Require

- A deliberate editorial art direction with a recognizable visual point of view.
- Strong typography, considered spacing, intentional asymmetry, and clear hierarchy.
- Distinctive compositions rather than repeated component templates.
- Meaningful, restrained motion and interactions that improve understanding or create a
  coherent experience.
- Specific, truthful content grounded in information provided by the user.
- Visual consistency without making every section look identical.

Before implementing a visual section, consider whether its composition is distinctive,
useful, and consistent with the overall art direction. Do not add effects merely because
they are fashionable.

## 3. Current Technology Baseline

Inspect the repository before relying on this list. The installed versions and existing
configuration are authoritative; do not upgrade or replace them without a justified,
approved reason.

Current installed baseline:

- Next.js App Router (`16.x`)
- React (`19.x`)
- TypeScript with strict checking
- Tailwind CSS 4 (`@tailwindcss/turbopack`)
- Three.js & React Three Fiber (used for the Hero 3D signature artwork)
- `pnpm`

### Optional technologies — use selectively

These are tools available for consideration, not mandatory dependencies:

| Technology | Appropriate use |
|---|---|
| Motion | UI transitions, component animation, and interaction |
| GSAP | Complex, sequenced timelines where it offers a clear advantage |
| Lenis | Smooth-scroll enhancement only when it improves usability |

Rules:

- Do not install optional tools by default.
- Prefer the smallest suitable solution for the requirement.
- Avoid overlapping animation systems without a clear architectural reason.
- Do not introduce a dependency for an effect that can be implemented cleanly with
  existing browser, CSS, React, or Next.js capabilities.
- Before adding a dependency, explain its purpose, alternatives, maintenance implications,
  bundle/runtime cost, and why it is justified.
- Keep the existing package manager and lockfile consistent. Do not switch package
  managers.

## 4. Professional Engineering Standards

Treat this as a professional software project, not a disposable visual prototype.

### 4.1 Architecture and separation of concerns

- Follow Next.js App Router and React conventions.
- Organize code by clear responsibility and feature/domain boundaries where useful.
- Separate presentation, stateful behavior, data, and reusable utilities when doing so
  improves clarity or reuse.
- Keep components focused on a coherent responsibility.
- Keep page and layout components understandable; extract components when complexity,
  reuse, or responsibility justifies it.
- Keep business or interaction logic out of purely presentational components when
  separation makes the code easier to reason about.
- Avoid giant components, deeply nested conditionals, and tightly coupled modules.
- Avoid premature abstraction, speculative folder structures, and unnecessary layers.
- Do not create abstractions used only once unless they materially improve clarity,
  testability, or future extension.
- Prefer composition and simple interfaces over complicated inheritance or configuration.

### 4.2 Clean code and maintainability

- Use clear, descriptive, consistent names.
- Keep functions and components focused and reasonably small.
- Avoid duplication, dead code, unused imports, unexplained magic values, and commented-out
  implementation leftovers.
- Keep styling predictable and consistent with the established design tokens.
- Prefer explicit, readable code over clever or compressed code.
- Add comments to explain non-obvious intent or constraints, not to narrate obvious code.
- Update or remove obsolete code when changing its responsibility.
- Do not leave temporary placeholders, debug output, or TODOs without explaining why they
  must remain.

### 4.3 TypeScript and React

- Preserve strict TypeScript settings.
- Prefer precise types and inferred types where inference is clear.
- Avoid `any`; use `unknown` and narrow safely when the type is not known.
- Do not silence type errors with unsafe casts, `@ts-ignore`, or broad lint suppression
  unless there is a documented, unavoidable reason.
- Keep React state minimal and derived values derived rather than duplicated.
- Use effects only to synchronize with external systems; do not use them for values that
  can be calculated during render or handled by event callbacks.
- Use stable keys for rendered collections.
- Avoid unnecessary client components. Prefer Server Components by default and add
  `"use client"` only where browser APIs, state, effects, or client-side interaction
  require them.
- Keep client/server boundaries intentional. Do not pass non-serializable values across
  Server Component boundaries.

### 4.4 Next.js practices

- Use App Router conventions for layouts, pages, loading, error, and metadata where
  appropriate.
- Choose rendering and data-fetching strategies based on actual requirements.
- Use `next/image`, `next/font`, and built-in platform capabilities when appropriate.
- Avoid turning static content into client-side work without a real need.
- Keep metadata, titles, descriptions, and social previews accurate.
- Do not add API routes, server actions, databases, authentication, or backend services
  unless the product requirements justify them.

### 4.5 Styling and design system

- Treat the established design tokens in `src/app/globals.css` as the source of truth.
- Reuse semantic tokens and surface classes instead of hardcoding colors across components.
- Do not introduce arbitrary values when an existing token or scale is suitable.
- Avoid conflicting styling systems or unnecessary custom CSS.
- Keep responsive behavior close to the component or layout it governs, while avoiding
  duplicated breakpoint logic.
- Do not modify or remove established tokens casually; explain any required design-system
  change.

### 4.6 Error handling and resilience

- Handle expected failure states explicitly.
- Do not silently swallow errors.
- Provide graceful fallbacks for browser capabilities or external resources that may fail.
- Keep user-facing error messages useful and avoid exposing internal implementation details.
- Do not assume WebGL, network access, or a high-performance device is always available.

### 4.7 Security and privacy

- Never commit secrets, API keys, credentials, private tokens, or `.env` files.
- Validate and safely handle user-controlled input if input features are introduced.
- Avoid unsafe HTML injection and unnecessary third-party scripts.
- Collect or expose personal information only when explicitly approved by the user.
- Use sanitized project assets and content; do not publish confidential client or internship
  information without permission.

## 5. Visual Design System

The portfolio follows an **Experimental Editorial — Hybrid Creative Technologist Portfolio**
direction with alternating dark and light editorial sections.

### Color palette

| Token | CSS Variable | Value |
|---|---|---|
| Ink Black | `--ink` | `#101114` |
| Warm Paper | `--paper` | `#F1F0EA` |
| Acid Lime | `--lime` | `#C5F169` |
| Electric Blue | `--blue` | `#6678FF` |
| Soft Coral | `--coral` | `#E77C55` |
| Slate | `--slate` | `#777B84` |

### Hybrid surfaces

- **Dark sections (`.surface-dark`):** Ink Black background (`#101114`), Warm Paper
  foreground (`#F1F0EA`), accessible muted light gray, and Acid Lime (`#C5F169`) as the
  primary signature accent.
- **Light sections (`.surface-light`):** Warm Paper background (`#F1F0EA`), Ink Black
  foreground (`#101114`), accessible dark gray, and Electric Blue (`#6678FF`) or Ink
  Black as accent.
- **Contrast rule:** Do not use Acid Lime as small text on Warm Paper backgrounds due to
  insufficient contrast. Use semantic tokens (`--background`, `--foreground`, `--muted`,
  `--border`, `--elevated`, `--accent`, `--highlight`) so components adapt cleanly per surface.
- **No theme toggle:** Hybrid surfaces are intentional per-section art direction, not a
  user-controlled dark/light switch.

### Typography

- **Display / Headings:** Space Grotesk (`--font-display`), expressive scale with fluid
  sizing (`clamp()`) and intentional line breaks.
- **Body / UI:** Inter (`--font-sans`), comfortable line lengths and clear contrast.
- **Metadata & Annotations:** System monospace stack (`--font-mono`) for section indexes,
  labels, project metadata, and technical annotations without downloading extra web fonts.

### Layout and section rhythm

- Editorial composition with asymmetric grids, intentional whitespace, thin borders, and
  restrained graphic annotations.
- Container max width around `1200px` (`--container-max`) with responsive gutters (`--gutter`).
- Avoid making every section look identical or turning all content into uniform rounded cards.

Planned hybrid section rhythm:

1. **Hero** — Dark (signature 3D cover)
2. **About** — Light editorial
3. **Expertise** — Dark experimental
4. **Selected Works** — Light editorial
5. **Journey** — Dark editorial
6. **Contact** — Light editorial

This rhythm guides visual contrast across the page, not a requirement for identical layouts.

## 6. Hero and 3D Signature Artwork

The 3D sculpture (`src/components/hero/`) is the portfolio's signature artwork and
recognizable visual identity—not a generic spinning primitive.

### Visual and editorial standards

- Hero must carry a strong editorial identity, clear hierarchy, and responsive composition.
- Never sacrifice text readability or interactive CTA usability for the artwork.
- Do not change the sculpture's geometry, physical material, or procedural studio
  environment without a clear, justified design or technical reason.

### Engineering and runtime quality

- Lazy-load the 3D scene (`next/dynamic` with `ssr: false`); never block initial render.
- Detect device capability profiles (`unsupported`, `still`, `lite`, `full`) and reduce
  dpr and geometry detail on touch or lower-powered devices.
- Respect `prefers-reduced-motion` (render a single static frame in `still` mode).
- Provide a static poster fallback (`SculpturePoster`) reserving the exact layout box to
  prevent layout shift.
- Wrap the Canvas in a WebGL error boundary (`SceneBoundary`) so failures fall back cleanly.
- Pause rendering when off-screen using `IntersectionObserver`.
- Dispose geometry, materials, environment textures, and event listeners on unmount.
- Mutate transforms via refs in `useFrame`; never trigger React state updates per frame.

## 7. Motion and Interaction

Motion should reinforce hierarchy, feedback, continuity, or storytelling.

- Prefer transform and opacity animations where practical.
- Use motion purposefully and with restraint; avoid layout-thrashing animations.
- Respect `prefers-reduced-motion`.
- Avoid scroll-jacking, excessive parallax, and unnecessary continuous animations.
- Do not make important content or interactions available only through hover.
- Ensure full keyboard accessibility and touch-friendly alternatives for pointer effects.
- Do not add animation libraries without a clearly justified need.

## 8. Performance Standards

Performance is a product requirement, not a final polishing task.

Prioritize:

- Core Web Vitals and real user experience.
- Fast initial rendering and useful content visibility.
- Minimal JavaScript and client-side hydration.
- Dynamic imports for heavy components where appropriate.
- Optimized images, fonts, and other assets.
- Avoiding layout shift and oversized media.
- Efficient React rendering and minimal state updates.
- Controlled animation, GPU, and WebGL workloads on mid-range mobile devices.

Do not add preloading, caching, memoization, or complex optimization patterns without
understanding their actual benefit.

## 9. Responsive Design and Accessibility

Every UI change must be analyzed and checked across these viewport widths:

- Small mobile: `360px`
- Mobile: `390–430px`
- Tablet: `768–835px` (and `640px+` breakpoint behavior)
- Desktop: `1024–1440px`
- Large desktop: `1920px`

### Responsive requirements

- Mobile-first implementation; recompose layouts intentionally for smaller screens rather
  than mechanically compressing desktop layouts.
- Check typography wrapping, horizontal overflow, grid composition, navigation clearance,
  button dimensions, spacing/padding, sculpture placement, text readability, and touch targets.

### Accessibility requirements

- Use semantic landmarks (`header`, `nav`, `main`, `section`) and logical heading hierarchy.
- Support full keyboard navigation and visible focus indicators (`:focus-visible`).
- Use ARIA attributes only when native HTML semantics are insufficient.
- Maintain sufficient color contrast across both dark and light surfaces.
- Provide accessible names for controls and ensure decorative artwork (`aria-hidden="true"`)
  does not interfere with screen readers.
- Respect `prefers-reduced-motion`.

Aim for WCAG 2.2 AA where applicable.

## 10. Content Integrity

- Use only facts supplied or confirmed by the user.
- Do not invent project metrics, business impact, user counts, testimonials, clients,
  employment history, education details, dates, awards, or skill levels.
- Clearly distinguish verified content from draft copy and placeholders.
- Do not expose confidential source code, credentials, internal URLs, or private client data.
- Keep public-facing copy specific, natural, and personal; avoid generic AI-style claims.
- Ask the user when a factual detail or publication permission is required.

## 11. SEO and Metadata

- Use meaningful page titles and descriptions.
- Use semantic document structure and landmarks.
- Provide descriptive alternative text for meaningful images; use empty alt text (`alt=""`)
  or `aria-hidden="true"` for purely decorative visuals.
- Ensure links have meaningful labels.
- Add structured data only when accurate and justified.
- Avoid keyword stuffing and generic metadata.

## 12. AI Agent Workflow

Follow this sequence for every task:

1. **Audit actual state:** Read `AGENTS.md`, inspect relevant files, installed versions,
   and `git status` without discarding existing user changes.
2. **Identify root cause and scope:** Separate confirmed facts from assumptions and define
   minimal scope boundaries.
3. **Plan briefly:** Summarize findings and present a concise implementation plan before
   editing.
4. **Implement minimally:** Make focused, incremental changes within scope. Do not touch
   unrelated files, perform large unrequested refactors, or add out-of-scope features.
5. **Review diff:** Inspect the complete `git diff` to verify cleanliness and scope.
6. **Run technical validation:**
   ```bash
   pnpm lint
   pnpm exec tsc --noEmit
   pnpm build
   ```
   (Run `pnpm build` when relevant and possible. Never claim a check passed without running
   it, and never suppress warnings with `--force`, `--legacy-peer-deps`, or overrides.)
7. **Report:** State changes made, validation results, risks, and honest limitations.

### Visual Verification Rule

**IMPORTANT:**

- AI agents must **not** take screenshots or instruct other tools/subagents to capture
  automated screenshots for visual validation.
- The project owner inspects the rendered UI directly in the browser.
- AI agents are responsible for code audit, responsive CSS analysis, technical validation,
  accessibility review, and reporting visual limitations that cannot be verified from code.
- Do not routinely ask the project owner for screenshots unless genuinely required to
  diagnose a specific issue.

## 13. Git Workflow

- **Development branch:** `develop`
- **Stable branch:** `main`
- Do **not** commit or push without explicit instruction from the project owner.
- Do **not** switch branches automatically, reset, force-push, or run destructive Git
  operations.
- Never discard uncommitted user changes.
- Once a phase is complete, report that the changes are ready for review and commit.
- `main` receives changes only through a merge approved by the project owner.

## 14. Communication

- Communicate with the user in **Indonesian**.
- Be direct, concise, and practical.
- Separate confirmed facts, assumptions, and recommendations.
- Always provide exact file paths and locations of changes.
- Never state a task is complete if required validations or work remain unfinished.

## 15. Definition of Done

A task is complete only when:

1. Implementation stays strictly within approved scope.
2. No unrelated files or configurations were modified.
3. `pnpm lint` and `pnpm exec tsc --noEmit` are clean.
4. `pnpm build` succeeds when relevant and possible.
5. Responsive behavior has been analyzed across required breakpoints.
6. Accessibility and performance implications have been reviewed.
7. The full `git diff` has been inspected.
8. No unverified visual claims are made.
