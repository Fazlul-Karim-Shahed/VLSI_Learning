# AGENTS.md — Personal Technical Knowledge Base (VLSI Notes)

> **Always read this file completely before modifying content or code in this repository.**
>
> When the user provides a new webpage URL, **DO NOT** create a new website, replace the app, or redesign the UI. Only read the source, extract & summarize the knowledge, add or update the appropriate JSON files inside `content/`, and validate/build the app.

---

## 1. Website Purpose & Philosophy

This is a **personal technical knowledge base** focused on:
- VLSI
- RTL Design
- SystemVerilog
- Design Verification
- FPGA
- Digital Electronics

It is designed to feel like a calm, minimal, fast **personal digital notebook**—built for daily revision and interview preparation, not a flashy dashboard or SaaS template.

---

## 2. Three-Level Content Hierarchy

Every piece of knowledge lives inside a flexible 3-level hierarchy:

1. **Level 1 — Subjects** (`content/subjects.json`)
   - Examples: `systemverilog`, `rtl-design`, `design-verification`, `fpga`, `digital-electronics`
2. **Level 2 — Chapters** (`content/subjects/<subjectId>/categories.json`)
   - Examples under `systemverilog`: `data-types`, `arrays`, `classes-oop`, `constraints`, `interfaces`, `assertions`
   - *Naming rule*: Always display and refer to Level 2 as **Chapter** (plural: **Chapters**) in the UI, search, and summaries. Keep the internal JSON filename (`categories.json`) and field (`categoryId`) unchanged for backward stability.
3. **Level 3 — Topics** (`content/subjects/<subjectId>/<categoryId>/<topicId>.json`)
   - Examples under `classes-oop`: `class.json`, `object.json`, `constructor.json`, `inheritance.json`, `polymorphism.json`, `encapsulation.json`

The app uses Vite's `import.meta.glob` inside `src/lib/content.ts` to **auto-discover** every `categories.json` and topic `.json` file.
- Navigation, topic counts, chapter counts, breadcrumbs, Prev/Next links, and Search all update **automatically**.
- Adding a new subject, chapter, or topic requires **zero changes to React code**.

---

## 3. Project Architecture & File Conventions

```text
/
├── AGENTS.md                        # Permanent agent instructions (this file)
├── content/
│   ├── subjects.json                # Ordered array of all Level-1 Subjects
│   └── subjects/
│       └── <subjectId>/
│           ├── categories.json      # Ordered array of Level-2 Chapters for this subject
│           └── <categoryId>/
│               └── <topicId>.json   # One standalone JSON file per Level-3 Topic
├── scripts/
│   └── validate-content.mjs         # Schema, slug, reference, and duplicate validator
└── src/
    ├── types/knowledge.ts           # TypeScript interfaces for Subject/Category/Topic
    ├── lib/content.ts               # Auto-discovery loader & lookup helpers
    ├── lib/search.ts                # Search across subjects, chapters, and topics
    ├── lib/highlight.ts             # Lightweight HDL/SV/VHDL/TCL syntax tokenizer
    ├── hooks/useTheme.ts            # Light/Dark theme persistence (localStorage)
    ├── components/                  # Layout, SearchModal, CodeBlock, RichText, SubjectIcon
    ├── pages/                       # HomePage, SubjectPage, CategoryPage, TopicPage
    ├── styles/
    │   ├── global.css               # Single source of truth for ALL CSS variables (colors, gradients, fonts, sizing, shadows, syntax)
    │   └── index.css                # Layout & component rules (strictly consume variables from global.css)
```

### Slug & Naming Rules
- All `id` values (`subjectId`, `categoryId`, `topicId`) must be lowercase kebab-case (`^[a-z0-9][a-z0-9-]*$`).
- Each topic file's name (`<topicId>.json`) **must exactly match** its `topic.id`.
- `topic.subjectId` and `topic.categoryId` **must exactly match** the parent directory path.
- Every `<categoryId>` folder must be declared in its subject's `categories.json`.
- Available `icon` names for subjects (`src/components/SubjectIcon.tsx`): `code-2`, `cpu`, `shield-check`, `circuit-board`, `binary`, `layers`, `terminal`, `zap`, `book-open`.

---

## 4. Topic JSON Schema

Every topic file (`content/subjects/<subjectId>/<categoryId>/<topicId>.json`) follows this structure:

```json
{
  "id": "topic-slug",
  "subjectId": "systemverilog",
  "categoryId": "classes-oop",
  "title": "Topic Display Title",
  "summary": "1–3 short sentences in simple technical Bangla keeping English technical terms.",
  "difficulty": "basic",
  "tags": ["keyword1", "keyword2"],
  "addedDate": "2026-12-29",
  "updatedDate": "2026-12-29",
  "order": 1,
  "keyRules": [
    "Concise rule or characteristic (inline `code` and **bold** supported)."
  ],
  "usage": "Optional 1–2 line note on why, where, and when the concept is used.",
  "sections": [
    {
      "heading": "Subtopic Heading",
      "summary": "1–2 short sentences explaining this subtopic.",
      "bullets": ["Optional concise bullet points."],
      "table": {
        "headers": ["Column A", "Column B"],
        "rows": [["Val 1", "Val 2"]]
      },
      "codeExamples": [
        {
          "title": "Short descriptive title",
          "language": "systemverilog",
          "code": "// Original code from the source, preserved accurately",
          "output": "Optional expected simulation output from the source",
          "explanation": "Brief Bangla explanation immediately below this code example."
        }
      ],
      "callout": {
        "type": "interview",
        "title": "Interview Tip",
        "content": "Concise interview-focused note."
      }
    }
  ],
  "differences": {
    "title": "Optional Comparison Table Title",
    "headers": ["Feature", "Option A", "Option B"],
    "rows": [["...", "...", "..."]]
  },
  "commonMistakes": [
    "Short bullet describing a common mistake."
  ],
  "interviewNotes": [
    "Short interview Q&A fact."
  ],
  "practiceQuestion": {
    "title": "Practice Question",
    "question": "Short real-world DV/VLSI project scenario in English explaining the context and PURPOSE, optionally mentioning just a light class name and a few essential fields/signals to orient the design. Keep it minimal—NO literal values, hints, starter code, or solutions.",
    "tasks": [
      "Clear, concise action item covering one or more concepts/edge cases from this topic page.",
      "Another tricky real-world requirement or debugging check—no hints or answers."
    ]
  },
  "sources": [
    {
      "title": "Exact Source Article Title",
      "url": "https://...",
      "site": "Site Name (e.g. ChipVerify, Verification Guide)",
      "accessedAt": "2026-12-29"
    }
  ]
}
```

### Field Notes
- **Inline formatting**: `RichText` supports inline `` `code` `` and `**bold**` inside `summary`, `keyRules`, `usage`, `sections[].summary`, `sections[].bullets`, `codeExamples[].explanation`, table cells, `callout.content`, `commonMistakes`, and `interviewNotes`. Do **not** put raw HTML tags in JSON strings.
- **Supported `language` values for syntax highlighting**: `systemverilog`, `verilog`, `vhdl`, `tcl`, `sdc`, `bash`, `text`.
- **Supported `callout.type` values**: `interview`, `warning`, `tip`, `note`.
- **Sample topics**: Only initial demo topics carry `"isSample": true` and `"sources": []`. Real topics ingested from URLs must **omit** `isSample` (or set it to `false`) and include the real `sources` entry.
- When extending an existing topic from a second URL, **preserve existing `sources`**, append the new source object, and set `"updatedDate"` to today (`YYYY-MM-DD`).

---

## 5. Content Writing & Summarization Rules

Follow these strictly for **every** topic:

1. **Language**: Simple technical **Bangla**.
2. **Terminology**: Keep standard technical terms, keywords, syntax, and identifiers in **English** (e.g., `logic`, `always_ff`, `virtual interface`, `race condition`, `constraint`, `polymorphism`).
3. **Brevity**: Explain each concept or subtopic in approximately **1–3 short sentences**.
4. **Complete coverage, minimal explanation**: Cover **every important concept, subtopic, variation, rule, and table** from the source—no skipped subtopics, no lengthy theory paragraphs, no filler or repetition.
5. **Code inline with concepts**: **Never** separate all code examples into one dump at the bottom. Every code example must live inside the exact `section.codeExamples` array of the concept it demonstrates.
6. **Explain every code example immediately**: Every `codeExample` must have a concise `explanation` right below it covering key statements and expected behavior. Include `output` when the source shows simulation output.
7. **Practical context**: Mention *why, where, and when* a concept is used (`usage`) when relevant.
8. **Interview readiness**: Include important differences (`differences`), common mistakes (`commonMistakes`), and interview facts (`interviewNotes`) whenever relevant to the source.
9. **Comprehensive Practice Question (mandatory for every topic)**:
   - Every topic page **must** include exactly **one tricky, real-world `practiceQuestion`** near the bottom of the page (before `Original Source`).
   - Write it in **English** framed as a **realistic VLSI/DV project scenario** (never a dry textbook topic-by-topic quiz):
     - `question`: brief intro explaining the project situation and **purpose** (what problem you are solving and why). You may lightly mention a suggested **class/module name** and a few **essential fields/signals** for orientation—keep it minimal.
     - `tasks`: concise bullet-point list of **what needs to be accomplished**, weaving together ALL concepts, subtopics, and edge cases on that topic page.
   - **Do NOT dictate** hardcoded literal values, full variable lists, or step-by-step line-by-line recipes.
   - **Strictly NO hints, NO starter code, NO walkthrough, and NO solution/answer**.
10. **Chapter Summary Topic (mandatory for every populated chapter)**:
    - Every populated chapter **must** include one dedicated summary topic file at the end of that chapter: `<categoryId>-chapter-summary.json` (with `"order"` set to `lastSiblingOrder + 1`).
    - Set `"title": "Chapter Summary: <Chapter Name>"` and include `"chapter-summary"` and `"revision"` in `"tags"`.
    - Summarize **every** topic in that chapter cleanly for fast 2-minute revision: concise Bangla `summary`, 5–8 high-yield `keyRules`, optional `usage`, structured `sections` covering all sibling topics (with compact bullets, summary `table`s where helpful, and **one very short, simple, accurate `codeExample` per section** with a brief Bangla `explanation` for instant syntax recall), one master `differences` comparison table, `commonMistakes`, flip-card `interviewNotes` (`"প্রশ্ন? — উত্তর"`), and one chapter-wide real-world English `practiceQuestion` (no hints/starter code/solutions).
    - Do **not** fabricate source URLs or unverified simulation outputs in summary snippets; prefer minimal, verified syntax examples derived from the chapter's sibling topics and reuse the chapter's existing `sources` links (deduplicated) in `sources[]`.
    - Whenever a new topic is added to or significantly changed inside an existing chapter, update that chapter's `<categoryId>-chapter-summary.json` (and keep it at the last `order`) so the summary stays complete and accurate.
11. **Tone**: Concise, crisp, interview-focused revision style.

---

## 6. Source Extraction & Code Preservation Rules

- **Read the entire webpage**, not just the introduction or first section.
- Extract **all** important concepts, subtopics, rules, code examples, variations, tables, simulation outputs, warnings, and notes.
- **Preserve original source code examples** faithfully (keep signal names, logic, syntax, and meaningful comments intact). Clean only obvious HTML scraping artifacts or broken whitespace.
- **Never invent source content.**
  - Do not fabricate code examples, outputs, rules, or source URLs.
  - If a webpage is blocked, behind a login/paywall, fails to load, or is missing sections, **clearly report what could not be accessed** instead of guessing or filling in from memory.

---

## 7. Automatic Chapter Placement, Progressive Ordering & Duplicate Prevention Rules

Before creating any file:
1. Read `content/subjects.json` and the relevant subject's `categories.json` (Chapters list).
2. Inspect existing topic filenames and their `order` / `difficulty` inside `content/subjects/<subjectId>/<categoryId>/`.
3. Map extracted concepts to the **best existing Subject and Chapter**.
4. Create a new chapter (in `categories.json`) or a new subject (in `subjects.json` + new folder with `categories.json`) **only when no existing one fits**.
5. **Progressive Ordering (mandatory at ALL 3 levels — Subjects, Chapters, and Topics)**:
   - Always order items from **Simple (`basic`) → Medium (`intermediate`) → Hard (`advanced`)**, **and** in **prerequisite-first sequence** so reading an earlier item makes the next one easier to understand.
   - Before inserting any new subject, chapter, or topic, check existing sibling items' `order` values and decide **exact best placement**—never blindly append to the end.
   - Re-number affected sibling `order` fields cleanly (`1, 2, 3, ...`) whenever inserting in the middle so the learning sequence stays continuous and logical.
6. **Duplicate check**: If a topic already exists (same concept, even if worded slightly differently):
   - Compare the new source against the existing topic JSON.
   - If the new source adds useful details, variations, code examples, differences, or interview notes → **update and extend the existing topic JSON** and append the new source to `sources[]` (updating `updatedDate`).
   - If the existing topic is already marked `"isSample": true`, replace the sample placeholder notes with verified source content, remove `"isSample"`, and add the real `sources` entry.
   - Never create redundant duplicate files for the same concept.
7. Preserve all unrelated existing topics untouched.

---

## 8. UI/UX & Theme Requirements

Keep these invariants whenever touching UI code:
- **Aesthetic**: Editorial digital reading notebook — minimal, calm, welcoming, strong typography (`Newsreader` headings, `Inter` + `Noto Sans Bengali` prose, `JetBrains Mono` code), subtle borders, soft colors.
- **Avoid**: Heavy gradients, glowing borders, loud rainbow card grids, oversized hero headings, excessive animations, unnecessary decorative clutter, or generic AI dashboard aesthetics.
- **Themes**: Both **Light Mode** and **Dark Mode** must stay readable, balanced, and persisted in `localStorage` (`vlsi-notes-theme`).
- **Responsive**: Desktop, tablet, and mobile layouts must remain clean and scrollable (including horizontal scroll for wide code blocks and comparison tables).
- **Simplicity**: Avoid unnecessary dependencies and complex backend infrastructure.

---

## 9. Exact Workflow When the User Provides a New URL

Follow these steps in order every time:

1. **Read `AGENTS.md`** (confirm rules & current conventions).
2. **Fetch & read the full webpage** from the provided URL. If inaccessible or incomplete, stop and report honestly to the user.
3. **Inspect existing hierarchy**: Check `content/subjects.json`, relevant `categories.json`, and existing topic JSONs in the target chapter (and check related chapters to prevent duplicates).
4. **Extract everything** from the page: topics, subtopics, rules, code examples, expected outputs, comparison tables, caveats, and notes.
5. **Plan placement & progressive order**:
   - Assign each concept to the best existing Subject → Chapter (create a new Chapter/Subject only if necessary).
   - Check existing `order` values at every affected level (Subject, Chapter, Topic) and place the new item in **Simple → Medium → Hard** and **prerequisite-first** sequence (renumbering siblings `1, 2, 3, ...` if inserting earlier).
   - Decide whether each item creates a **new** `<topicId>.json` or **updates/extends** an existing one.
6. **Write/update JSON files** following the schema (Section 4), Bangla/English writing rules (Section 5 — including one tricky, hint-free English `practiceQuestion` covering every subtopic on the page, and creating/updating the chapter's `<categoryId>-chapter-summary.json` at the end of the chapter), and fidelity rules (Section 6).
7. **Run validation**: Execute `npm run validate` to verify JSON syntax, schema, matching IDs/paths, valid dates, and absence of duplicates.
8. **Verify build**: Execute `npm run build` to ensure TypeScript and Vite bundle cleanly with zero errors.
9. **Commit & push to GitHub**: After `npm run validate` and `npm run build` pass, run `git add -A`, `git commit -m "<concise summary>"`, and `git push` so changes stay synced to `https://github.com/Fazlul-Karim-Shahed/VLSI_Learning.git`.
10. **Summarize clearly to the user**: List which subjects/chapters were used (or created), which topics were added or updated (with file links), note any source limitations if applicable, and confirm `validate`, `build`, and `git push` succeeded.
