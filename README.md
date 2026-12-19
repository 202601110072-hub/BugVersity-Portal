# BugVersity Portal

A playful single-page, four-view React application built for the **MITAOE BUG_03** ragebait UI challenge (**MIT Academy of Engineering, Pune · Alandi Campus**). All student records, roll numbers, subjects, departments, and hall tickets are fictional and clearly marked **SAMPLE**.

## Run Steps

```bash
npm install
npm run dev      # starts the Vite dev server on http://localhost:3000
npm run build    # compiles production bundle into dist/
npm run lint     # runs TypeScript type checking (tsc --noEmit)
```

## Tech Stack

- **React + Vite + TypeScript**
- **Zustand** (`src/store/usePortalStore.ts`) for portal state, toast queue, sound toggle, ranks, achievements, XP, specimens, and Confusion Meter
- **Web Audio API** (`src/utils/soundEngine.ts`) for zero-file synthesized audio cues (off by default, < 0.5s each, non-overlapping)
- **Framer Motion** for view transitions, 3D card flip, dodges, modals, and confetti
- **Tailwind CSS v4** with a twilight navy, warm amber, and gold theme
- **html-to-image** for exporting the watermarked `SAMPLE` Hall Ticket as a PNG

## Features & Hidden Pattern

1. **Glossy pills are fake; plain underlined links are real.** Shiny gradient pills fire playful toasts, trigger the coin-into-balloon sound (when enabled), and increment the Confusion Meter (**Skip to Hall Ticket** reveals a real link underneath).
2. **Tabs are offset by one.** Clicking tab `X` opens the view immediately *after* `X`, while the active highlight marks the view you just *left*.
3. **Arrows are swapped.** Inside Notices, `← Next page` advances and `→ Previous page` steps back.
4. **Notices run in reverse fragments.** Five fictional notices appear 2 per page in reverse order (`5 & 4` → `3 & 2` → `1`). **Notice 1** holds the plain underlined **Open Hall Ticket** link.
5. **Bugversity Ranks & Named Specimens:** Progress from `First-Year Explorer` → `Lab Bench Rookie` → `MITAOE Maze Debugger` while catching `The Alandi Shortcut`, `The Indrayani Loop`, `The Pune Traffic Arrow`, `The Last-Bench Link`, and the optional keyboard-friendly fifth specimen.
6. **Optional Synthesized Audio (Off by Default):** Toggle `Sound: Off / On` in the header for soft non-overlapping Web Audio cues (coin jingle into deflating balloon, tiny bicycle horn, nope blip, rubber stamp thud + paper tear, rewind sweep + pop, and a warm three-note campus bell chord).

Built for the MITAOE BUG_03 challenge. No real student data used.
