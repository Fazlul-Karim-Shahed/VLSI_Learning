# VLSI Notes

A calm, fast, and minimal **personal technical knowledge base** built for daily revision and interview preparation in **VLSI**, **RTL Design**, **SystemVerilog**, **Design Verification**, **FPGA**, and **Digital Electronics**.

Instead of relying on a backend or database, every note lives as a structured JSON file inside the repository. The application auto-discovers subjects, chapters, and topics at build time—so adding new knowledge requires zero changes to React code.

---

## Features

- **Three-Level Hierarchy** — Organized cleanly as **Subject → Chapter → Topic**, ordered progressively from **Simple → Medium → Hard** and prerequisite-first so earlier topics make later ones easier to grasp.
- **Interview-Focused Notes** — Concise technical explanations written in simple Bangla while keeping standard technical terms, keywords, and syntax in English.
- **Inline Collapsible Code Blocks** — Every code example sits alongside the concept it demonstrates. Code and expected simulation outputs start collapsed for active recall, expand smoothly on click, support one-click copy, and keep their explanation visible right underneath.
- **Custom Syntax Highlighting** — Lightweight, dependency-free tokenizer supporting `systemverilog`, `verilog`, `vhdl`, `tcl`, `sdc`, and `bash`.
- **Real-World Practice Questions** — Each topic ends with a collapsible, hint-free engineering scenario and task list tying together every concept and edge case on the page.
- **Instant Global Search** — Press `⌘K` (or `/`) from anywhere to search across subjects, chapters, topics, rules, headings, and keywords with full keyboard navigation.
- **Light & Dark Reading Themes** — Serene editorial palettes persisted automatically in `localStorage`.
- **Single-File Global Styling** — All colors, gradients, typography, spacing, layout widths, radii, shadows, transitions, and syntax colors are centralized in `src/styles/global.css`.
- **Zero Backend, Zero Database** — Pure static React + Vite bundle backed by version-controlled JSON files and an automated schema validator.

---

## Current Library Structure

**Subjects (5):**
- **SystemVerilog** — **16 chapters**, **137 progressive topics** (`Introduction & Basics`, `Data Types`, `Arrays`, `Control Flow & Loops`, `Scheduling Semantics`, `Classes & OOP`, `Randomization`, `Constraints`, `Functional Coverage`, `Assertions`, `Interfaces & Modports`, `Threads & Processes`, `Interprocess Communication`, `Testbench Components`, `Advanced Features`, `Interview Questions`)
- **RTL Design**
- **Design Verification**
- **FPGA**
- **Digital Electronics**

---

## Project Structure

```text
.
├── AGENTS.md                        # Persistent conventions & workflow guidelines
├── content/
│   ├── subjects.json                # Level-1 Subjects
│   └── subjects/
│       └── <subjectId>/
│           ├── categories.json      # Level-2 Chapters for this subject
│           └── <categoryId>/
│               └── <topicId>.json   # Level-3 Topic files (one JSON per topic)
├── scripts/
│   └── validate-content.mjs         # JSON schema, slug, date & duplicate validator
└── src/
    ├── types/knowledge.ts           # TypeScript interfaces
    ├── lib/content.ts               # Auto-discovery content loader & helpers
    ├── lib/search.ts                # Client-side search index
    ├── lib/highlight.ts             # Dependency-free HDL/SV syntax highlighter
    ├── hooks/useTheme.ts            # Light/Dark theme persistence
    ├── components/                  # Layout, CodeBlock, RichText, SearchModal, SubjectIcon
    ├── pages/                       # HomePage, SubjectPage, CategoryPage, TopicPage
    └── styles/
        ├── global.css               # Single source of truth for all CSS variables
        └── index.css                # Layout & component rules
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested with Node.js 22)
- npm

### Commands

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Validate all content JSON files (schema, IDs, dates, duplicates)
npm run validate

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Adding or Updating Content

Content is auto-discovered by Vite using `import.meta.glob`:

1. Add or locate a **Subject** inside `content/subjects.json`.
2. Add or locate a **Chapter** inside `content/subjects/<subjectId>/categories.json`.
3. Create or update `content/subjects/<subjectId>/<categoryId>/<topicId>.json` following the schema documented in `AGENTS.md`.
4. Run `npm run validate` and `npm run build` to verify everything checks out.

Navigation, topic counts, chapter counts, difficulty filters, breadcrumbs, previous/next links, and search update automatically.

---

## Tech Stack

- **React 19** & **TypeScript**
- **Vite 6**
- **React Router 7**
- **Lucide React** icons
- Plain modular CSS with centralized custom properties (`src/styles/global.css`)
- Typography: `Newsreader`, `Inter`, `Noto Sans Bengali`, and `JetBrains Mono`

---

## License

This repository is maintained as a personal study and revision notebook. Source attribution links are recorded directly inside individual topic pages.
