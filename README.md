# Hilmy Putra — Pixel RPG Portfolio

An interactive personal portfolio built with Next.js, React, TypeScript, and Tailwind CSS, inspired by retro RPG games and pixel-art environments.

The portfolio presents my background, technical skills, projects, professional journey, activities, and certifications through an interactive RPG-inspired experience.

## Overview

This project combines a personal developer portfolio with a pixel-art RPG-inspired interface. Visitors can explore different sections as realms, interact with characters, discover projects, and track exploration progress.

The experience is designed with two visual themes:

- **Midnight Fantasy** — a dark fantasy-inspired environment.
- **Pastel Candy Fantasy** — a bright, soft, pastel-inspired environment.

## Features

- **Interactive RPG Environment** — Eight explorable sections presented as themed realms.
- **Dual Theme System** — Switch between Dark and Pink themes with persistent preferences.
- **Voxel World Map** — Interactive archipelago navigation connecting the portfolio sections.
- **RPG Exploration System** — Exploration progress, quests, XP, collectibles, and achievements.
- **Pixel Art Characters** — Interactive characters with section-specific animations and effects.
- **Project Showcase** — Dedicated presentation of selected development projects.
- **Responsive Layout** — Designed for desktop, tablet, and mobile screens.
- **Accessibility Support** — Keyboard navigation, focus indicators, and reduced-motion support.
- **Scroll Interactions** — Animated transitions and interactive navigation.
- **Contact Portal** — Contact links and social profiles presented through an RPG-inspired interface.

## Portfolio Sections

| Section | Realm | Description |
|---|---|---|
| Home | Developer Sanctuary | Introduction and interactive world overview |
| About | Lore Village | Personal background and education |
| Expertise | Arcane Workshop | Technical skills and technology exploration |
| Projects | Project Archipelago | Selected development projects |
| Journey | Forest Trail | Professional and organizational experience |
| Activity | Lantern Plaza | Activities, volunteering, and research |
| Certification | Crystal Archive | Professional learning and certifications |
| Contact | Warp Portal | Contact information and social links |

## Tech Stack

### Core

- [Next.js](https://nextjs.org/) — React framework
- [React](https://react.dev/) — UI library
- [TypeScript](https://www.typescriptlang.org/) — Static typing
- [Tailwind CSS](https://tailwindcss.com/) — Styling

### Animation & Interaction

- [GSAP](https://gsap.com/) — Animation and scroll interactions
- **CSS Animations** — Character movements and environmental effects
- **SVG** — Pixel-art rendering and visual effects

### Development Tools

- [pnpm](https://pnpm.io/) — Package manager
- [ESLint](https://eslint.org/) — Code linting
- **Git & GitHub** — Version control

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 24 or compatible version
- pnpm 12 or compatible version
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/hilptra/hilmy-portofolio.git
```

Navigate to the project directory:

```bash
cd hilmy-portofolio
```

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Build the production application |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm exec tsc --noEmit` | Run TypeScript type checking |

## Project Structure

```text
hilmy-portofolio/
├── public/
│   └── images/
│       └── voxel-assets/
├── src/
│   ├── app/
│   ├── components/
│   ├── data/
│   └── lib/
├── AGENTS.md
├── package.json
├── pnpm-lock.yaml
├── next.config.ts
└── tsconfig.json
```

- `src/app/` — Application routes, layouts, and global styles.
- `src/components/` — Reusable UI components and interactive sections.
- `src/data/` — Portfolio content, character data, and configuration.
- `src/lib/` — Shared utilities, state management, and application logic.
- `public/images/` — Static visual assets.

## Featured Projects

Some projects presented in this portfolio:

- **Gamevo Store** — Game top-up platform. ([Live Website](https://gamevo-store.vercel.app/))
- **City Library** — Library information and catalog application. ([Live Website](https://hilmy.alwaysdata.net/?source=hilmy-portfolio))
- **Pakelagi** — Preloved fashion catalog platform. ([Live Website](https://pakelagi.vercel.app/))
- **Personal Portfolio** — This interactive Pixel RPG portfolio.

## Development & Quality Checks

The project uses the following checks before release:

```bash
pnpm lint
pnpm exec tsc --noEmit
git diff --check
pnpm build
```

## Deployment

The application is designed for production deployment with [Vercel](https://vercel.com/).

A production build can be generated using:

```bash
pnpm build
```

For local production testing:

```bash
pnpm start
```

## About Me

**Hilmy Putra** — Full-Stack Developer

Information Systems student at Universitas Bina Sarana Informatika, interested in building web and mobile applications.

- GitHub: [@hilptra](https://github.com/hilptra)
- LinkedIn: [Hilmy Putra](https://www.linkedin.com/in/hilmy-putra/)
- Instagram: [@hilmyyptra](https://www.instagram.com/hilmyyptra/)
- Email: [hilmyp70@gmail.com](mailto:hilmyp70@gmail.com)

## License

This repository contains personal portfolio code and assets. Unless explicitly stated otherwise, the original project assets and design materials are not licensed for redistribution or commercial reuse.

---

Built with curiosity, creativity, and a little RPG adventure.
