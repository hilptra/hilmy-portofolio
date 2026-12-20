# AGENTS.md

# Hilmy Putra — Personal Interactive Portfolio

This file defines the persistent design, engineering, quality, and workflow rules for AI coding agents working in this repository. Read it before inspecting, planning, or changing code. Follow it in every phase unless the project owner explicitly changes a rule.

## 1. Project identity and objective

**Project:** Hilmy Putra — Personal Interactive Portfolio  
**Purpose:** Present authentic work and demonstrate UI/UX thinking, frontend craftsmanship, and software engineering through a distinctive interactive website.

The website should feel like a carefully art-directed personal digital experience—not a conventional CV page, agency website, generic SaaS landing page, or AI-generated template.

**Creative direction:** Futuristic editorial; premium dark visual identity; immersive but controlled interactions; strong typography; deliberate composition; meaningful motion; personal-first identity.

Core principles: originality over templates, purpose over decoration, user experience over gimmicks, and quality over quantity.

## 2. Non-negotiable anti-AI-slop standards

Avoid:
- Generic, interchangeable hero layouts and boilerplate landing-page patterns.
- Excessive purple/blue gradients, neon glow, borders, and glassmorphism.
- Repetitive grids of identical cards without a clear content reason.
- Random floating shapes, decorative noise, and meaningless animations.
- Generic stock illustrations or visuals unrelated to the portfolio's identity.
- Generic AI-style marketing copy and empty buzzwords.
- Fake statistics, skill percentages, testimonials, achievements, clients, or project outcomes.
- Invented personal, educational, or professional information.

Required approach:
- Establish and maintain a coherent art direction.
- Use intentional typography, hierarchy, spacing, proportions, and composition.
- Make each visual element serve a content, design, or UX purpose.
- Use asymmetry and visual experimentation when they improve storytelling.
- Keep effects selective and restrained.
- Prefer authentic project imagery and custom visual assets.
- Do not equate visual complexity with design quality.

## 3. Technology baseline and dependency policy

The initial environment was reported as:
- Next.js 16.5.3
- React 19.3.1
- TypeScript 5.9.3
- Tailwind CSS 4.3.3
- ESLint 10.17.0
- pnpm 12.26.0

These are historical baseline values, not permission to assume the current repository still uses them. Always inspect `package.json`, the lockfile, and actual installed versions before changing dependencies.

Principles:
- Prefer stable, actively maintained releases and official documentation.
- Use Next.js App Router, TypeScript, and Tailwind CSS 4 conventions.
- Prefer Server Components; use Client Components only for browser APIs, state, or interaction that requires them.
- Keep dependencies minimal, compatible, and purposeful.
- Before adding a package, explain the requirement, check whether the current stack can solve it, and verify maintenance and version compatibility.
- Do not upgrade or downgrade unrelated packages.
- Never use `--force`, `--legacy-peer-deps`, or arbitrary overrides merely to silence peer-dependency warnings.
- Report unresolved dependency warnings honestly; do not hide or suppress them.

Potential technologies to evaluate only when needed:
- Motion for React interactions and common animation.
- Three.js / React Three Fiber for the custom 3D centerpiece.
- GSAP for complex timelines that genuinely need it.
- Lenis only if native scrolling cannot provide the intended experience.

Do not install all planned technologies at project initialization. Avoid overlapping animation libraries for the same responsibility.

## 4. Design system

Use centralized, reusable design tokens. The following palette is the starting direction and may be refined when a clear design reason exists.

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
- Display/headings: Space Grotesk.
- Body/interface: Inter.
- Use clear typographic hierarchy and responsive sizing such as `clamp()`.
- Prefer optimized font loading through Next.js and avoid unnecessary runtime font requests.

Suggested desktop scale:
- Hero: 76–104px.
- Section headings: 48–64px.
- Card headings: 24–32px.
- Body: 16–18px.
- Captions: 12–14px.

Spacing should follow a consistent 4px-based scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px.

Suggested radii:
- Buttons: 12px.
- Small cards: 16px.
- Large cards: 24px.
- Hero containers: 32px.
- Floating navigation: pill-shaped.

Use accents selectively. Maintain contrast, visual restraint, and consistency. Do not force every component to use gradients, glow, or glass effects.

## 5. Architecture and code quality

Write clean, modular, maintainable code without premature abstraction.

- Use descriptive names and focused components.
- Avoid giant components, duplicated logic, and unnecessary component splitting.
- Use strict TypeScript; avoid `any` unless unavoidable and documented.
- Keep styles organized. Global styles should contain tokens, resets, and genuinely global behavior—not unrelated page-specific styling.
- Follow App Router conventions and keep client-side JavaScript minimal.
- Use semantic HTML and appropriate Next.js metadata and image APIs.
- Use dynamic imports for expensive client-side experiences when appropriate.
- Do not add state management, API clients, database layers, providers, or abstractions without a real requirement.

Possible organization as the project grows:
- `src/app`: routes and layouts.
- `src/components`: shared UI.
- `src/features`: feature-specific code when justified.
- `src/lib`: shared utilities.
- `src/data`: structured portfolio content.
- `src/types`: shared types.
- `src/hooks`: reusable hooks when needed.

This is guidance, not a requirement to create every folder immediately. Organize around actual responsibilities.

## 6. Responsive design is mandatory

Every frontend change must be reviewed at mobile, tablet, and desktop sizes. Target ranges:
- Mobile: 360–639px.
- Tablet: 640–1023px.
- Desktop: 1024–1439px.
- Large desktop: 1440px and above.

Requirements:
- No unintended horizontal overflow, clipped content, or unreadable text.
- Use appropriate container padding, spacing, and touch target sizes.
- Recompose layouts for smaller screens; do not merely shrink desktop layouts.
- Check heading wrapping, paragraph width, card proportions, text-to-border padding, buttons, navigation, dropdowns, interactive controls, image cropping, and section spacing.
- Do not rely on hover-only interactions on touch devices.
- Mobile quality is as important as desktop quality.

## 7. Animation, interaction, and 3D

Motion must support storytelling, hierarchy, feedback, or navigation. Do not animate merely because it is possible.

- Keep transitions intentional and responsive.
- Avoid scroll-jacking, excessive parallax, and movement that interferes with reading.
- Respect `prefers-reduced-motion`.
- Avoid unnecessary CPU/GPU work.
- Ensure content remains accessible if animation or WebGL is unavailable.

Interaction priorities:
- Essential: scroll-aware navigation, subtle content reveals, responsive navigation, clear interactive states.
- Enhanced: abstract 3D centerpiece, subtle pointer response, project-image interactions, magnetic CTA only when appropriate.
- Optional: custom desktop cursor and cinematic transitions.

For 3D:
- Lazy-load heavy experiences.
- Provide a static fallback.
- Use optimized geometry, materials, and rendering.
- Avoid excessive post-processing and expensive continuous rendering.
- Keep mobile devices usable and do not let 3D obstruct primary content.

Do not implement advanced effects before core layout and UX are stable.

## 8. Content integrity and privacy

Never invent or publish unverified:
- Education dates, employment history, professional experience, clients, project outcomes, statistics, certifications, technical proficiency, contact details, or availability status.

Use clearly identified placeholders only during development. Do not present placeholders as facts.

Use authentic project screenshots and assets where available. For confidential work, do not expose private company information, internal data, credentials, CCTV footage, or unauthorized imagery. Confirm publication permission when needed.

## 9. Accessibility

Follow modern accessibility practices and target WCAG 2.2 AA where practical.

- Use semantic HTML and a logical heading hierarchy.
- Ensure keyboard navigation and visible focus states.
- Provide accessible labels and correct link/button semantics.
- Use meaningful alternative text.
- Maintain sufficient color contrast.
- Support reduced motion.
- Do not sacrifice accessibility for visual effects.

## 10. SEO and performance

Prepare for production with appropriate metadata, descriptive titles, meta descriptions, Open Graph metadata, sitemap, robots configuration, semantic structure, optimized images, and optimized fonts as appropriate.

Do not add analytics, tracking, or third-party scripts without an explicit requirement.

Performance goals (targets, not guarantees):
- Lighthouse Performance: 90+.
- Lighthouse Accessibility: 90+.
- Lighthouse Best Practices: 90+.
- Lighthouse SEO: 90+.

Measure production behavior; do not treat development-mode results as production performance.

## 11. Mandatory workflow for every phase

### A. Audit first
Before editing:
1. Inspect relevant files and current project structure.
2. Read the relevant configuration and package versions.
3. Check `git status`.
4. Understand existing conventions and working behavior.
5. Identify risks, dependencies, and scope boundaries.

Do not assume repository state based on old conversation context.

### B. Plan
Provide a concise plan stating:
- What will change and why.
- Which files will be modified or created.
- Which files should remain untouched.
- Whether dependencies are required and why.

### C. Implement within scope
- Follow the requested phase only.
- Make the smallest complete change.
- Preserve existing working behavior.
- Avoid unrelated refactoring and speculative features.
- Do not implement future phases prematurely.

### D. Validate
Run applicable checks, normally:
- `pnpm lint`
- `pnpm build`

Also inspect TypeScript errors, browser console errors, responsive behavior, accessibility, and visual regressions as relevant.

Never claim a check passed unless it was actually run. If a check cannot be run, state that clearly.

### E. Report
Summarize:
- Audit findings.
- Files changed and reasons.
- Dependencies added or confirmation none were added.
- Validation commands and actual results.
- Responsive review results.
- Remaining issues and limitations.

Do not commit or push unless the project owner explicitly asks. The project owner runs Git operations. After a phase passes review, suggest a concise commit message.

## 12. Scope control

- Do not modify unrelated files.
- Do not perform broad refactors without justification.
- Do not introduce a database, backend, or CMS when static content is sufficient.
- Do not alter deployment configuration during unrelated phases.
- Do not remove existing functionality without explaining why.
- If a task requires scope expansion, explain the reason and proposed impact before proceeding.

## 13. Git and security

- Preserve existing Git history.
- Never rewrite history or force-push without explicit authorization.
- Never commit secrets, credentials, private keys, or populated environment files.
- Review `.gitignore` before adding sensitive configuration.
- Keep the package lockfile consistent with dependency changes.
- Do not claim that files are safely ignored without checking the actual repository state.

## 14. Communication

The project owner prefers explanations and guidance in Indonesian. Use English for code identifiers and technical naming where appropriate.

Clearly distinguish confirmed facts, assumptions, recommendations, completed work, and unresolved issues. Do not hide warnings or overstate readiness.

## 15. Decision priority

When trade-offs arise, prioritize:
1. User experience.
2. Visual originality and design quality.
3. Accessibility.
4. Performance.
5. Maintainability.
6. Technical correctness.
7. Long-term scalability.

Build intentionally. Keep the experience fast, accessible, responsive, authentic, and memorable.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
