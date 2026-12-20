# AGENTS.md — Hilmy Putra Portfolio

This file defines the engineering, design, and delivery standards for this repository.
Read it before auditing, planning, or changing code. These rules apply to every phase
unless a more specific, user-approved task instruction narrows the scope.

---

## 1. Project Identity

**Project:** Hilmy Putra — Personal Portfolio  
**Purpose:** Build a distinctive, premium, interactive personal portfolio that presents
design and software engineering work through a cohesive digital experience.

This is a personal portfolio, not a creative agency or SaaS landing page.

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

- Repetitive grids of identical rounded cards without a clear information purpose.
- Purple/blue gradients, neon glow, glassmorphism, blur, and shadows applied everywhere.
- Generic SaaS layouts or predictable template compositions.
- Decorative elements that do not support meaning, hierarchy, or interaction.
- Excessive pill shapes, oversized headings without typographic intent, and arbitrary
  floating badges.
- Unnecessary scroll effects, cursor gimmicks, parallax, or motion added only to appear
  impressive.
- Generic copy such as “passionate developer crafting innovative solutions”.
- Invented metrics, testimonials, clients, project outcomes, experience, credentials,
  or personal details.

### Require

- A deliberate art direction with a recognizable visual point of view.
- Strong typography, considered spacing, intentional asymmetry, and clear hierarchy.
- Distinctive compositions rather than repeated component templates.
- Meaningful motion and interactions that improve understanding or create a coherent
  experience.
- Specific, truthful content grounded in information provided by the user.
- Visual consistency without making every section look identical.

Before implementing a visual section, consider whether its composition is distinctive,
useful, and consistent with the overall art direction. Do not add effects merely because
they are fashionable.

## 3. Current Technology Baseline

Inspect the repository before relying on this list. The installed versions and existing
configuration are authoritative; do not upgrade or replace them without a justified,
approved reason.

Current project baseline:

- Next.js App Router
- React
- TypeScript with strict checking
- Tailwind CSS 4
- pnpm

### Optional technologies — use selectively

These are tools available for consideration, not mandatory dependencies:

| Technology | Appropriate use |
|---|---|
| Motion | UI transitions, component animation, and interaction |
| Three.js | Custom real-time 3D scenes |
| React Three Fiber | Declarative React integration for Three.js |
| GSAP | Complex, sequenced timelines where it offers a clear advantage |
| Lenis | Smooth-scroll enhancement only when it improves usability |

Rules:

- Do not install all tools by default.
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

- Treat the established design tokens in `globals.css` as the source of truth.
- Reuse tokens for colors, typography, spacing, radii, and layout.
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

The intended direction is **Premium Dark Futuristic Editorial**.

### Core palette

| Token | Value |
|---|---|
| Background | `#070910` |
| Secondary background | `#0C1020` |
| Card | `#12182A` |
| Elevated surface | `#1A2238` |
| Primary violet | `#8B5CF6` |
| Blue | `#3B82F6` |
| Cyan | `#22D3EE` |
| Main text | `#F1F5F9` |
| Muted text | `#94A3B8` |
| Border | `rgba(148, 163, 184, 0.15)` |

Typography direction:

- Space Grotesk for display/headings.
- Inter for body and UI.
- Use responsive type scales and preserve readable line lengths.

Design guidance:

- Use violet, blue, and cyan selectively; do not make every section a gradient.
- Use glass or translucent surfaces only when they support depth or hierarchy.
- Maintain deliberate contrast and readable text.
- Use whitespace and composition rather than decoration to create sophistication.
- Keep the visual language coherent while allowing individual sections to have their own
  composition.

Do not replace the established palette or typography without an explicit design reason.

## 6. 3D and Immersive Experience

3D is an important part of the intended portfolio identity. The direction may include an
abstract organic liquid-glass / iridescent-chrome centerpiece.

The goal is a high-quality, art-directed 3D experience — not a generic spinning object.

### Visual quality

- Pay attention to form, silhouette, material, lighting, reflections, camera, composition,
  and motion.
- Make the object feel integrated with the typography and page composition.
- Ensure motion is intentional, subtle where appropriate, and never competes with content.
- Avoid default-looking geometry, generic shader effects, and gratuitous movement.

### Engineering and runtime quality

- Load heavy 3D code only when needed; use dynamic import and lazy loading appropriately.
- Provide a meaningful static or lightweight fallback when WebGL is unavailable or disabled.
- Respect reduced-motion preferences.
- Consider device capability, viewport size, pixel ratio, GPU load, memory, and thermal
  impact.
- Avoid unnecessary re-renders and allocations in render loops.
- Reuse geometry and materials where appropriate; dispose of GPU resources correctly.
- Keep shaders, textures, geometry complexity, and post-processing within a deliberate
  performance budget.
- Do not force desktop-quality rendering on mobile devices.
- Ensure the page remains usable if the 3D scene fails to load.

Do not introduce 3D libraries until the phase that actually needs them.

## 7. Animation, Scrolling, and Interaction

Motion should reinforce hierarchy, feedback, continuity, or storytelling.

- Prefer transform and opacity animations where practical.
- Avoid layout-thrashing animations and excessive simultaneous effects.
- Keep transitions responsive and interruptible where appropriate.
- Respect `prefers-reduced-motion`.
- Do not hijack scrolling or prevent normal browser navigation.
- Do not make important content available only through hover.
- Ensure pointer-based effects have touch-friendly alternatives or are disabled where
  unsuitable.
- Avoid global smooth scrolling if it harms accessibility, browser expectations, or
  perceived performance.

Choose Motion, GSAP, Lenis, CSS, or native browser APIs based on the actual interaction.
Do not combine libraries without a clear need. GSAP and Lenis are optional tools, not
default requirements.

## 8. Performance Standards

Performance is a product requirement, not a final polishing task.

Prioritize:

- Core Web Vitals and real user experience.
- Fast initial rendering and useful content visibility.
- Minimal JavaScript and client-side hydration.
- Route-level and component-level code splitting where beneficial.
- Lazy loading for below-the-fold and expensive content.
- Optimized images, fonts, and other assets.
- Avoiding layout shift and oversized media.
- Efficient React rendering and state updates.
- Controlled animation, GPU, and WebGL workloads.
- Good performance on mid-range mobile devices, not only developer hardware.

Use measurements and profiling before making speculative optimizations. Treat Lighthouse
scores as useful diagnostics, not as a substitute for real-device usability.

Do not add preloading, caching, memoization, or complex optimization patterns without
understanding their actual benefit.

## 9. Responsive Design and Accessibility

Every UI change must be checked at these viewport widths:

- Small mobile: 360px
- Common mobile: 390px
- Tablet: 768px
- Small desktop: 1024px
- Desktop: 1440px
- Large desktop: 1920px where relevant

Requirements:

- Mobile-first implementation.
- Recompose layouts for smaller screens instead of merely shrinking desktop layouts.
- No unintended horizontal overflow, clipped text, overlap, or inaccessible controls.
- Check typography, line breaks, spacing, card proportions, image crops, navigation,
  dropdowns, buttons, and touch targets.
- Do not rely on hover for essential interactions.
- Use semantic HTML and accessible names.
- Support keyboard navigation and visible focus states.
- Use ARIA only when native HTML semantics are insufficient.
- Maintain sufficient contrast and logical heading order.
- Respect reduced-motion preferences.
- Test both pointer and keyboard interaction for interactive components.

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
- Use semantic landmarks and a logical heading hierarchy.
- Provide descriptive alternative text for meaningful images; use empty alt text for
  purely decorative images.
- Ensure links have meaningful labels.
- Add structured data only when accurate and justified.
- Avoid keyword stuffing and generic metadata.

## 12. Mandatory Workflow for Every Phase

Follow this sequence for every implementation task.

### Step 1 — Audit first

Before editing:

- Read this `AGENTS.md`.
- Inspect relevant files and existing architecture.
- Check installed versions, scripts, conventions, and current implementation.
- Identify existing behavior that must be preserved.
- Check Git status and do not overwrite unrelated user changes.
- Identify risks, dependencies, and scope boundaries.

### Step 2 — Plan

- Summarize findings.
- Propose the smallest implementation plan that satisfies the task.
- Identify files likely to change.
- Explain any dependency or architecture decision.
- Wait for approval when the requested scope or a material decision is ambiguous.

### Step 3 — Implement within scope

- Make focused, incremental changes.
- Preserve existing working behavior.
- Follow the standards in this document.
- Do not refactor unrelated code.
- Do not add speculative features or future-phase work.
- Do not change dependencies, configuration, or data structures without justification.

### Step 4 — Validate

Run relevant checks, normally:

```bash
pnpm lint
pnpm build
```

Also perform relevant type checks, tests, browser checks, responsive checks, accessibility
checks, or performance measurements when applicable and available.

Do not claim a check passed unless it was actually run successfully. If an environment
limitation prevents a check, report the exact limitation and distinguish it from a code
failure.

Do not suppress warnings or weaken rules merely to obtain a passing result. In particular,
do not use `--force`, `--legacy-peer-deps`, or dependency overrides solely to hide peer
dependency warnings.

### Step 5 — Report

Report:

- What was audited.
- What changed and why.
- Files changed.
- Architecture and dependency decisions.
- Validation commands and actual results.
- Responsive, accessibility, and performance checks performed.
- Known limitations, risks, and remaining technical debt.

Do not claim visual or responsive verification based only on a successful build. Browser
screenshots or direct browser inspection are required for visual sign-off.

## 13. Scope and Change Control

- Implement only the requested phase.
- Do not build later-phase features early.
- Do not make unrelated formatting or refactoring changes.
- Avoid migrations, backend services, databases, CMS, authentication, or APIs unless
  explicitly required and approved.
- Do not delete files or alter established behavior without explaining why.
- Keep changes reviewable and reasonably small.
- If the task reveals a larger architectural issue, report it and propose a separate phase
  rather than silently expanding scope.

## 14. Git and Delivery Workflow

Branch strategy:

- `main` is the GitHub default branch and stable release branch.
- `develop` is the active integration and development branch.
- Perform normal feature work on `develop`.
- Do not commit feature work directly to `main`.
- Merge `develop` into `main` only after review and explicit user approval.

The user runs Git commands, commits, pushes, and merges.

Unless explicitly requested, do not commit, push, merge, rebase, reset, or change branches.
Never discard user changes.

After a phase passes review, provide a concise suggested commit message and the exact
commands to commit and push `develop`.

## 15. Communication

- Communicate with the user in Indonesian.
- Be direct, practical, and transparent.
- Explain technical trade-offs in understandable terms.
- Do not overstate quality, test coverage, performance, or completion.
- Separate confirmed facts, assumptions, and recommendations.
- Ask only for information that is genuinely needed.
- Do not proceed beyond the approved phase without agreement.

---

## Final Quality Bar

A phase is not complete merely because the code compiles.

Before considering work complete, ask:

1. Is the result visually intentional and free from generic AI-template patterns?
2. Is the implementation clean, correctly typed, and easy to maintain?
3. Is the architecture appropriate without being over-engineered?
4. Does it work across required screen sizes and input methods?
5. Is it accessible and respectful of reduced motion?
6. Does it avoid unnecessary JavaScript, dependencies, and runtime cost?
7. Have relevant checks actually been run and reported honestly?
8. Are all claims and portfolio content truthful and approved?

If any critical answer is no, address it or clearly report why it remains unresolved.
