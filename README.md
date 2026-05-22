# Survey Builder

A browser-based survey authoring tool built with React, TypeScript, and Vite. Build surveys with branching logic in a split-pane UI, then save them to Supabase or export as JSON.

## Setup

```bash
npm install
```

Create `.env.local` with your Supabase credentials (optional — the app works without them):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

```bash
npm run dev   # http://localhost:5173
```

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check without emitting |

## Architecture

The app renders two panes side-by-side: **BuilderPane** for authoring and **PreviewPane** for live preview with branching. State is managed by a plain `useSurveyStore()` hook (no external state library), created once in `App.tsx` and prop-drilled to both panes.

**Survey format:**
```ts
{ questions: Question[], logic: Rule[] }
```

**Branching rules** (`src/preview/evaluator.ts`) are single-condition: if question X equals answer Y, jump to question Z. No compound AND/OR logic in V1.

**Question types** are self-registering. Each type in `src/questions/` implements `QuestionTypeContract` and calls `register()`. The registry (`src/questions/types.ts`) is the only place that maps type strings to implementations — no switch statements.

**Database** (Supabase): `surveys` table stores the JSON definition; `responses` stores answer data. Both columns are `jsonb`.

## Adding a question type

1. Create `src/questions/<type>.ts` implementing `QuestionTypeContract`
2. Call `register(...)` at the bottom of the file
3. Import it once in `src/questions/index.ts`

No other files need to change.

## V1 scope

Not included: theme editor, drag-and-drop reorder (use ↑/↓), compound branching, quota controls, URL redirect on completion, contact/panel management.
