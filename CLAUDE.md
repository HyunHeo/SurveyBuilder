# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # start dev server at http://localhost:5173
npm run build        # tsc -b && vite build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
```

Lint and typecheck must both pass before committing. There are no tests yet (`npm test` exits 0).

## Architecture

Single-page React app with a two-pane layout: **BuilderPane** (left) for authoring, **PreviewPane** (right) for live preview.

**State** lives in `src/lib/store.ts` as a plain `useSurveyStore()` hook — no Zustand, Redux, or Context. The store is created once in `App.tsx` and passed as a `store` prop to both panes.

**Survey data model** (`src/lib/types.ts`):
- `SurveyDefinition` = `{ questions: Question[], logic: Rule[] }`
- `Rule` = `{ if: { question, equals }, then: { goto } }` — single-question, single-answer, single-jump only (no AND/OR)

**Question type registry** (`src/questions/types.ts`): each type implements `QuestionTypeContract` and self-registers via `register()`. Adding a new type means creating `src/questions/<type>.ts` and importing it once in `src/questions/index.ts` — no switch statements anywhere else should need to change.

**Branching logic** is evaluated in `src/preview/evaluator.ts` (`nextQuestionId()`).

**Supabase** (`src/lib/supabase.ts`) is optional — the app works without credentials, just with a console warning. Tables: `surveys` (jsonb definition), `responses` (jsonb data). The client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from `.env.local`.

## Key conventions

- IDs: always `crypto.randomUUID()`. Never `Math.random()` or index-based IDs (`q${index}`).
- No new dependencies without clear justification. React only — no second UI framework.
- Question reordering uses ↑/↓ buttons, not drag-and-drop.

## Working style

Make all changes autonomously without asking for confirmation first.

## Out of scope (V1)

Theme editor, contact/panel management, URL redirect on survey end, quota controls, compound branching logic, drag-and-drop reorder, plugin loader, validation DSL.
