# QROOK — interactive prototype

Frontend-only prototype of QROOK, a premium connected fashion brand: garments with an embroidered symbol and a branded QR that opens a digital identity the owner controls.

Everything is simulated in the browser (mock data, magic-link sign-in, payments, production, analytics). State lives in `localStorage` and can be reset from the **Prototype** panel (bottom-left).

## Run

```bash
npm install
npm run dev
```

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Motion · Recharts · Zustand · Lucide

## Demo shortcuts

- Demo account: sign in at `/login` with “Use demo account” (Nikola)
- Public scan pages: `/s/a8K2xP`, `/s/Am7Rq2`, `/s/sN4vT8`, `/s/uC9wE1`, `/s/pZ2nB6`, `/s/mD8xR4`, `/s/x0x0x0`
- Gift activation codes: `QRK-7K4M-2P9X`, `QRK-3HTW-8C6V`
- Company workspace: `/workspace/studio-north`
- Internal admin: `/admin`

The branded QR codes are decorative design concepts and are not production-scannable.

## Motion

Animations follow Emil Kowalski's rules. His skills ([emilkowalski/skills](https://github.com/emilkowalski/skills), MIT) are vendored in `.claude/skills/` so any Claude Code session in this repo uses them. Use `/review-animations` or `/improve-animations` before you ship motion changes. Shared curves, durations and the stagger helper live in `src/components/ui/motion.ts`.
