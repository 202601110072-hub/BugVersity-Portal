# BugVersity Portal

A playful single-page, four-view React application built for the **MITAOE BUG_03** ragebait UI hackathon challenge (**MIT Academy of Engineering, Pune · Alandi Campus**). All student records, roll numbers, subjects, departments, certificates, and hall tickets are fictional and clearly marked **SAMPLE**.

## Build & Deployment Commands

```bash
npm install      # install dependencies
npm run dev      # run development server on http://localhost:3000
npm run lint     # run TypeScript type checking (tsc --noEmit)
npm run build    # build production bundle into dist/
npm run preview  # preview the production dist/ build locally
```

Deploy the generated static `dist/` folder to any static host (Vercel, Netlify, Cloudflare Pages, or GitHub Pages) — no backend or database is required.

## Mandatory Core Features Preserved

- Exactly four views: **Home**, **Timetable**, **Notices**, and **Hall Ticket**
- Misleading offset-by-one navigation tabs (active style highlights the view just left)
- Awkward floating round **Back** (advances one view) and **Home** (returns to previous non-Home view) buttons
- Shiny fake gradient pills with humorous toasts vs. plain underlined real links
- Reverse-order 2-item **Notices** fragments across 3 pages with swapped left/right arrows (`← Next page`, `→ Previous page`) and **Notice 1** holding the Hall Ticket link
- **Hall Ticket** confirmation modal, diagonal `SAMPLE` watermark, and `html-to-image` PNG download
- Functional **Reset Portal** confirmation where both choices reset all state cleanly

## Enhancements Included

- **Interactive Ragebait Meter:** Click the **Confusion** header chip to inspect live counts for fake pills, offset hops, swapped arrows, hover dodges, and Easter eggs.
- **Downloadable Survival Certificate:** Preview and export a `SAMPLE`-watermarked **BugVersity Survival Certificate** PNG from the Hall Ticket view, Ragebait Meter, or Bug Journal.
- **Subtle Humorous Loading Captions:** Brief non-blocking loading quips appear on view transitions alongside the wrong-then-correcting breadcrumb trail.
- **Hidden Easter Eggs:**
  1. Triple-click the **M / B03** typographic crest in the header.
  2. Search `MITAOE`, `BUG03`, or `pigeon` in the campus search bar.
  3. Click **"No real student data used."** in the footer.
  4. Discoverable Secret System Diagnostics terminal (via keyboard sequence or rapid clicks on the system status bar).
- **Advanced Ragebait Add-Ons:**
  - **Institutional Memory:** Session-only tracking of navigation attempts, repeated Back clicks, fake-button clicks, download attempts, per-view visits, and elapsed session time.
  - **Pre-emptive Bureaucracy:** Dismissible contextual `Office Memo` bar reacting to recent interaction patterns.
  - **Reality Drift:** Subtle, readable shifts in twilight ambient glow, dot-grid contrast, hero tint/scale, corridor labels, and pagination hints as interaction resistance rises. *(Note: the portal uses a generated twilight campus image and CSS depth layers rather than a WebGL/Three.js 3D canvas, so Reality Drift operates on CSS lighting and UI labels.)*
  - **The Registrar:** Deterministic administrative persona (`Auto`, `Formal`, `Suspicious`, or `Hostile`) grounded strictly in session metrics (no external AI calls).
  - **Hall Ticket Boss Fight:** Interactive, skippable three-stage satirical approval flow with dynamic rejection reasons preceding the real Hall Ticket confirmation modal and PNG download.
  - **Secret System Diagnostics:** Terminal-style diagnostics modal displaying live session counters, department visits, resistance percentage, drift level, and a secret system message.
  - **Audit Mode:** Visually distinct parchment-and-crimson **Institutional Audit Report** dossier automatically triggered after 10 tracked interactions (and reopenable from **The Registrar** or the `View Audit` link).
- **Visual Polish:** Subtle drifting twilight campus ambient glow, architectural dot-grid depth, consistent `campus-card` elevation shadows, and Escape-key support on inline prompts.
- **Optional Web Audio Sound Effects (Off by Default):** Clean non-overlapping synthesized cues toggled via `Sound: Off / On` in the header.

Built for the MITAOE BUG_03 challenge. No real student data used.
