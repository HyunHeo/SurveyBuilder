# Survey Builder — Agent Guide

## Commands
- `npm run dev` — start dev server (http://localhost:5173)
- `npm test` — must pass before any commit
- `npm run lint && npm run typecheck` — must pass

## To add a new question type
1. Create `src/questions/<type>.ts` implementing `QuestionTypeContract` from `./types.ts`
2. Call `register(...)` at the bottom of the file
3. Import once in `src/questions/index.ts`
4. No other file should change. If you're editing a switch statement, fix the abstraction instead.

## Architecture
- **State**: `src/lib/store.ts` — `useSurveyStore()` hook. No Zustand, Redux, or Context.
- **Store creation**: Once in `App.tsx`, passed as `store` prop to `BuilderPane` and `PreviewPane`.
- **Survey format**: `{ questions: Question[], logic: Rule[] }` (see `src/lib/types.ts`)
- **Branching rules**: `src/preview/evaluator.ts` — single-question, single-answer, single-jump.
- **Registry**: `src/questions/types.ts` — `registry` map, `register()` fn. No switch statements.
- **DB**: Supabase. Tables: `surveys` (jsonb definition), `responses` (jsonb data).

## File map
```
src/
  lib/
    supabase.ts    ← Supabase client (reads VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
    store.ts       ← useSurveyStore hook
    export.ts      ← downloadSurveyJson()
    types.ts       ← shared TS interfaces
  questions/
    types.ts       ← QuestionTypeContract interface + registry
    index.ts       ← 4 import lines, triggers register() side effects
    single-select.ts
    multi-select.ts
    numeric.ts
    grid.ts
  builder/
    BuilderPane.tsx      ← toolbar, type palette, question list
    QuestionCard.tsx     ← per-question card with ID badge
    SkipLogicSelect.tsx  ← inline → jump to… dropdown
  preview/
    evaluator.ts    ← nextQuestionId()
    PreviewPane.tsx ← live preview, branching, restart
  App.tsx           ← creates store, renders BuilderPane + PreviewPane side-by-side
```

## Env vars
Never hardcode credentials. Use `.env.local` (git-ignored via `*.local`):
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## Boundaries
- Never add a dependency without justification.
- Stack is React — do not introduce a second framework.
- Do not build: plugin loader, dynamic imports, validation DSL, theme editor, quota controls.
- Do not hardcode credentials.
- IDs: always `crypto.randomUUID()`. Never `Math.random()` or index-based IDs like `q${index}`.
- V1 branching: single-question, single-answer, single-jump. No AND/OR compound conditions.

## Not in scope (V1)
- Theme editor
- Contact/panel management
- URL redirect on survey end
- Quota controls
- Compound branching logic
- Drag-and-drop reorder (use ↑/↓ buttons)
