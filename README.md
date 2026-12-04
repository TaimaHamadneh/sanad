# سند (Sanad)

مساعد آمن ضد الابتزاز والعنف الرقمي، باللهجة الفلسطينية. مشروع مجتمعي من Orryvia Systems.
Prototype under review with partner organizations: not for public use yet.

## What it does

Analyzes a suspicious message, gives a 24-hour action plan, guides evidence collection and account
security, and points to support (police 100, ambulance 101, Sawa 121). No sign-up, no stored
conversations, never asks for images.

## How it is built

- `src/flow/content.ts`: every word Sanad says (reviewed by the partner before launch).
- `src/flow/engine.ts`: turns a node into one step of the conversation. Stateless: every choice
  carries the id of the next node, so no channel stores anything.
- `src/flow/keywords.ts`: on-device fallback for message analysis. The AI (day 2) only chooses a
  category; it never writes advice.
- `src/components/Chat.tsx` + `src/app/page.tsx`: the web version, with quick exit and wipe.
- WhatsApp (day 2) reuses the same flow.

## Commands

- `npm run dev`, `npm run build`, `npm run check` (lint, format, types, unit tests)
- `npm run test:e2e` (after `npm run build`)
- `npm run content:export` → `docs/CONTENT_REVIEW.md`, every message for the partner's review.
