# Survey Builder

A browser-based survey authoring tool built with React 19, TypeScript, and Vite. Build surveys with branching/skip logic, preview them in a fullscreen modal, then publish to Supabase or export as JSON.

**Live demo:** https://HyunHeo.github.io/SurveyBuilder

## Features

- **4 question types:** Single Select, Multi Select, Numeric, Grid (matrix)
- **Skip logic:** per-choice branching rules that jump to any question
- **Reorder questions** with ↑/↓ buttons
- **Export** survey definition as JSON
- **Preview** the full survey flow in a fullscreen modal
- **Publish** to Supabase (optional); auto-loads your latest survey on startup

## Setup

```bash
npm install
npm run dev   # http://localhost:5173
```

Supabase is optional. Without credentials the app works fully — Publish just logs a warning. To enable persistence, create `.env.local`:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

**Supabase tables required:**

| Table | Columns |
|---|---|
| `surveys` | `id uuid`, `definition jsonb`, `updated_at timestamptz` |
| `responses` | `id uuid`, `data jsonb` |

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server at http://localhost:5173 |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check without emitting |
| `npm run deploy` | Build and publish to GitHub Pages |

## Architecture

**State** lives in `src/lib/store.ts` as a plain `useSurveyStore()` hook — no Zustand, Redux, or Context. Created once in `App.tsx` and passed as a `store` prop down the tree.

**Survey data model** (`src/lib/types.ts`):
```ts
SurveyDefinition = { name?: string; questions: Question[]; logic: Rule[] }
Rule = { if: { question: string; equals: string }; then: { goto: string } }
```

**Question type registry** (`src/questions/types.ts`): each type implements `QuestionTypeContract<TConfig, TResponse>` and self-registers via `register()`. Adding a new type means creating `src/questions/<type>.ts` and importing it once in `src/questions/index.ts` — no switch statements anywhere else change.

**Branching logic** is evaluated in `src/preview/evaluator.ts` (`nextQuestionId()`). Rules are single-condition only: if question X equals answer Y, jump to question Z.

**Layout:** `BuilderPane` (full width) contains a toolbar (survey name, Export/Preview/Publish buttons) and a scrollable question list. The Preview opens as a fullscreen modal (`PreviewModal` → `PreviewPane`).

## Adding a question type

1. Create `src/questions/<type>.ts` implementing `QuestionTypeContract`
2. Call `register(...)` at the bottom
3. Import it once in `src/questions/index.ts`

Nothing else changes.

## Out of scope (V1)

Theme editor, drag-and-drop reorder, compound (AND/OR) branching, quota controls, URL redirect on completion, contact/panel management.
