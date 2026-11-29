# CLAUDE.md — Task Priority App

## Project Overview
A simple web app for manually prioritizing tasks. Users add tasks, reorder them by importance, and mark them done.
MVP1 shipped. Current work: **v2 "ตัดสินใจทีละคู่"** — pairwise ordering review, deadline labels, inline title editing, universal undo/redo.
Where v2 stands (2026-11-29): slices 0–3 and visual direction G are live; slice 4 (inline title edit) is done on branch `slice-4`, waiting for the PO to try it before merge; slice 5 (QA and close-out) is next.
- MVP1 requirements: `docs/PRD.md`
- v2 requirements and acceptance criteria: `docs/PRD-v2.md` — always check it before implementing a feature.
- Slice status, past decisions, and what comes next: `docs/DEV_PLAN.md` — read it before starting work.

## Tech Stack
- React 18 + Vite + TypeScript (strict mode)
- Tailwind CSS v4 via `@tailwindcss/vite` (CSS-first, no `tailwind.config`)
- @dnd-kit (core + sortable + utilities) for drag & drop
- localStorage for persistence
- Vitest + React Testing Library (+ user-event, jest-dom) for tests; oxlint for lint

## Commands
- `npm run dev` — start dev server
- `npm test` — run tests (use `npm test -- --run` for a single non-watch run)
- `npx vitest --run --sequence.shuffle` — shuffled run; tests must not depend on order
- `npm run build` — production build; its `tsc -b` step is what enforces type-level tests
- `npm run lint` — lint
- `bash scripts/verify-v2.sh [--pre-commit] [--slice N]` — v2 verification (report only); checks test ids of slices 0..N, default = latest slice
- `bash scripts/verify-v2.selftest.sh` — proves verify-v2 catches planted defects (25 cases, at least one per check, ~16 min; far slower if the Mac sleeps with the lid closed — run long gates in the background)
- `bash scripts/verify-phase0.sh`, `bash scripts/verify-phase2.sh` — retired phase snapshots, see Scope guards

## Project Structure
```
src/
  types/        # Task, Store
  hooks/        # useTasks — sole owner of task state, persistence, and undo history
  lib/          # storage.ts (+ migration), date.ts, labels.ts (all UI text), review.ts (pure pairwise-review logic),
                #   deadline.ts (pure: due date → label for a given day),
                #   calendarDate.ts (pure, imports nothing: isCalendarDate — the one rule for a valid due date)
  components/   # presentational UI: TaskInput, TaskList, TaskItem, DoneSection, EmptyState, ReviewMode, DueBadgeLabel,
                #   plus handleDragEnd.ts, cardPointerSensor.ts, listCollisionDetection.ts, focusNeighbor.ts
  test/         # setup.ts, smoke test
  App.tsx       # the only caller of useTasks
scripts/        # verify-phase0.sh, verify-phase2.sh + self-test (retired snapshots), verify-v2.sh + verify-v2.selftest.sh
docs/
  PRD.md        # MVP1
  PRD-v2.md     # v2 — user stories US-6..US-18 with Given/When/Then AC
  DEV_PLAN.md
  MANUAL_QA.md
```

## Data Model (v2)
```ts
type Task = {
  id: string;          // crypto.randomUUID()
  title: string;
  order: number;
  status: "todo" | "done";
  createdAt: string;   // ISO
  completedAt?: string;
  dueDate?: string;    // "YYYY-MM-DD" local calendar date, no time, no timezone
};

type Store = { schemaVersion: 2; tasks: Task[] };
```
- localStorage key: `task-priority-app:tasks`
- v1 data (a bare `Task[]`) migrates to `Store` v2 in memory on load and is written back only on the user's first change. A clean v1 array must never produce a corrupt-backup.
- Missing data, unparseable JSON, or a value that is neither an array nor a v2 store → start with an empty list; storage errors never throw.
- `schemaVersion` higher than this app knows → show an empty list with a "newer version" message, disable mutations, and never overwrite localStorage.
- Otherwise keep only valid tasks: drop items with missing/wrong-typed fields, a bad status, `done` without `completedAt`, or a malformed `dueDate` (must match `^\d{4}-\d{2}-\d{2}$` and be a real date — drop just that field, keep the task); keep the first of duplicate ids; strip unknown fields. Then renumber todo `order` to 0..n-1 (by order, then createdAt).
- If anything was discarded, first save the raw string to `task-priority-app:tasks:corrupt-backup` (latest overwrites); clean data never writes a backup.
- New tasks are inserted at the **top** of the todo list (US-18, PO 2026-11-05): `addTask` prepends the task (first in the stored array too) and renumbers todo `order` 0..n-1 with `withTodoOrder`, like after a move — never a negative `order`. ↩ from "เสร็จวันนี้" (`uncompleteTask`) still appends to the bottom; undo of a delete still restores the original position.

## v2 Scope — IN
Pairwise ordering review (one button, bottom-up, n-1 questions, skippable, exit anytime), optional deadline shown as a label only, inline title editing, undo/redo across every action, schema v2 + migration, placeholder contrast fix.

## v2 Scope — OUT (do NOT build)
Sorting or auto-promoting by deadline, nudges to move overdue tasks up, pairwise comparison on add, auto-prompting the review at the start of a day, time-of-day in deadlines, recurring tasks, notifications, tags/categories/subtasks/notes, touch dragging, login/cloud sync/sharing, export/import JSON.
If a task seems to need any of these, stop and ask instead of implementing.

## Coding Conventions
- Functional components and hooks only.
- Keep all task state logic in `useTasks`; only `App.tsx` calls it. Components receive values and handlers via props and must not import `useTasks`, `lib/storage`, `lib/date`, `lib/deadline`, call `new Date(`, or touch `localStorage` (`scripts/verify-v2.sh` V2-02, V2-18). V2-02 also keeps `lib/review.ts`, `lib/deadline.ts` and `lib/calendarDate.ts` pure.
- All UI text lives in `src/lib/labels.ts`; no Thai literals in components or `App.tsx`.
- No new dependencies without asking first.
- Accessibility: all buttons have labels; drag & drop must support keyboard; ↑ disabled on first item, ↓ disabled on last; review mode announces each new pair via `aria-live="polite"` and traps focus inside itself.
- Drag & drop: a mouse drag can start anywhere on a card — `listeners` go on the `<li>`, and `CardPointerSensor` refuses to start from the card's buttons (↑ ↓ ✓ ✕ and any control added later). `attributes` and `setActivatorNodeRef` stay on the ⠿ handle, so keyboard dragging and screen-reader semantics live there. Sensors: `CardPointerSensor { distance: 5 }` + KeyboardSensor with `sortableKeyboardCoordinates`. Touch/mobile dragging is not supported. A row being edited inline must not start a drag: an area marked `data-no-drag` (the due-date editor, and the whole row while its title is being renamed) refuses pointer drags everywhere inside it, empty space and the ⠿ handle included — the sensor checks `data-no-drag` before anything else. A control marked `data-drag-surface` (the title button) still counts as card surface: press and move > 5px drags the row, press and release is a click. dnd-kit swallows the click that follows a drag, so dropping a row never opens the title field (MANUAL_QA M-36).
- Deadline never changes `order`. Any code path that sets or clears `dueDate` leaves every task's `order` untouched.
- Rename (slice 4, US-14):
  - `useTasks.renameTask(id, title)` goes through `apply()` like every mutator (undoable, label `labels.history.rename(old, new)`): the title is trimmed like a new task's; an empty or whitespace-only title, the title it already has, a done task, an unknown id or newer-version data is a no-op with no history entry. Nothing else about the task changes — not `order`, not `dueDate`.
  - In `TaskItem` the title **is** the rename button (`labels.rename.button` "แก้ชื่อ: {title}", no separate ✎). It is `tabIndex={-1}` so the row's Tab order stays as P2-10 pins it (PO 2026-11-19: keyboard-only users cannot reach rename by Tab — accepted), and at one line of text it is about 26px high: the second exception to the 40px minimum, after the due-date button.
  - Pressing it swaps it for a one-line `<input type="text">` (`labels.rename.input` "ชื่องาน: {title}", 40px high) holding the title, focused with the caret at the end; the row grows about 14px while it is open. Enter saves and returns focus to the title button (Enter is `preventDefault`ed so the key press cannot re-open the field); Escape restores the old title and returns focus; leaving the field (blur, including clicking ↑ ↓ ✓ ✕ or another control) saves first and leaves focus where the user clicked. Enter / Escape are `onKeyDown` on the field itself, never on window/document. ⌘Z inside the field belongs to the browser (the global shortcut skips text fields).
  - The title field and the due-date editor are independent: both can be open on one row, and Escape in one closes only that one.
  - Done rows (`DoneSection`) have no rename button: the title is plain text.
- Due dates (slice 3):
  - `useTasks.setDueDate(id, dueDate | null)` goes through `apply()` like every mutator (so it is undoable): todo tasks only; a string must pass `isCalendarDate` (`lib/calendarDate.ts`); an invalid date, the value the task already has, a done task or an unknown id is a no-op with no history entry; `null` removes the key (never `dueDate: undefined`). `uncompleteTask` keeps `dueDate` and drops only `completedAt`.
  - `isCalendarDate` lives in `src/lib/calendarDate.ts` (pure, imports nothing) and is the **only** date-validity rule: storage (load), `useTasks.setDueDate` and `dueBadge` all import it. Never write a second check — two copies drifted once (`dueBadge('2026-13-01')` gave a badge, found by the slice 3 test plan).
  - `src/lib/deadline.ts` is pure (imports only `labels`, `calendarDate` and types): `dueBadge(dueDate, now)` → `{ kind: 'overdue' | 'today' | 'tomorrow' | 'later', text } | null`; `null` for `undefined` and for anything `isCalendarDate` rejects. Days are compared as calendar days built from year/month/day numbers — never `new Date('YYYY-MM-DD')`, which is UTC midnight and shifts the day in timezones behind UTC (test S3-14 runs under `America/Los_Angeles`). "later" is `Intl.DateTimeFormat('th-TH', { day, month: 'short' })`, plus the Buddhist year when the year differs from today's.
  - `App` computes the badges on every render with `new Date()` and passes plain `{ kind, text }` data down (`dueBadges` map → `TaskList`/`TaskItem` and `ReviewMode`; `DoneSection` gets none: done rows show no badge and no due-date button). A page left open past midnight keeps yesterday's labels until the next action that re-renders App (AC-12.6) — an action that changes nothing does not count.
  - `TaskItem`: the due-date button sits under the title (Tab order ⠿ → กำหนดส่ง → ↑ → ↓ → ✓ → ✕); its accessible name is "กำหนดส่ง: {title}" or "กำหนดส่ง: {title}, {badge}" and always contains the visible text. It is 28px high — the one control below the app's 40px minimum (PO 2026-11-15: desktop use, above the 24px of WCAG 2.5.8), so a one-line row is 66px; every other button and the date field stay ≥ 40px. It toggles an inline editor on its own full-width line: `<input type="date">` + "ลบกำหนดส่ง" (only when a date exists) + "เสร็จ". Opening focuses the date field; Escape (an `onKeyDown` on the editor element, never on window/document), "เสร็จ" and "ลบกำหนดส่ง" close it and return focus to the due-date button.
  - The date field is **uncontrolled**. While one part of a date (day/month/year) is being retyped the browser reports `''`; a controlled field would be reset to the old date at that moment. So: a half-typed value is ignored — `''`, and a year below 1000, which is what Chromium reports while the year is typed digit by digit (0002 → 0020 → 0202 → 2026; PO 2026-11-14, a rule of this field only — `setDueDate` and storage still accept such years) — removing a due date is the button's job only, React never writes to the field while the user types, and an effect on `task.dueDate` writes the current value into it only when the due date changes from elsewhere while the editor is open (undo/redo in the header).
  - ⌘Z with focus in the date field belongs to the browser, like any text field. Each completed date is its own undo step; they are not merged.
  - `ReviewMode`: the badge is shown under the title on both cards, and a card with a badge is named "{title}, {badge}" (`labels.review.cardName`) — in its `aria-label` and in `announcePair` / `announceUndo`. The round summary uses titles only.
- Undo/redo: one history stack in `useTasks` (a pure `useReducer`: `{ present, past, future, dirty }`, one whole-list snapshot per action, each entry labelled from `labels.history`), max 50 steps, session-only (not persisted). An action that changes nothing (e.g. ↑ on the first row) creates no entry. Saving is driven by `dirty`, never by comparing array references — an undo back to the first snapshot must still write localStorage. Every undo/redo writes localStorage like a normal action. Undo of a delete restores the task to its original position. `moveTask(id, direction, reason)` takes `'swap'` from the review mode only to change the label.
- Undo/redo shortcuts: the **one** `window.addEventListener('keydown', …)` in the app lives in `App.tsx`, bound once (ref to the latest handler), and handles only undo/redo — it must never touch Escape (`scripts/verify-v2.sh` V2-15). Match on `e.code` (`KeyZ`/`KeyY`), not `e.key`, so a Thai layout works; ⌘/Ctrl+Z = undo, ⇧⌘Z or Ctrl+Y = redo; do nothing on `e.repeat`, for newer-version data, while focus is in a text field (native undo; the date field of the due-date editor counts), or while a task is lifted with the keyboard (`aria-pressed="true"` on the activator); `preventDefault` only when an undo/redo actually happened.
- "เลิกทำ"/"ทำซ้ำ" (`UndoControls`) sit right of the title in the header on both the main page and the review mode; fixed accessible names, the action label in `title` + `aria-describedby`; hidden for newer-version data.
- In the review mode, "เลิกทำ" / ⌘Z undoes the last *answer* (App keeps `reviewHistory`): a swapped answer is reverted with `undo({ redoable: false })` so it can never come back as a redo, the pair and counter return, focus goes to the upper card, the live region announces `labels.review.announceUndo`. Redo is disabled for the whole mode. Undo during the 800 ms hold ends the hold at once. Closing or "อีกรอบ" drops the answer history; swaps that stay applied are still undoable one by one on the main page.
- Review mode: the ordering logic is pure functions in `src/lib/review.ts` (no React, storage, dates or `useTasks`); a "lower" answer is applied with the existing `moveTask(id, 'up')` — no new mutation. `App` renders `ReviewMode` instead of the page (TaskInput, lists and DoneSection are not rendered, not just hidden). Escape and the focus trap are `onKeyDown` on the mode's outermost element (header + dialog, `tabIndex={-1}`); never add a `document` listener for Escape, it would steal it from keyboard dragging (the only global listener is the undo/redo one in App.tsx). The trap's Tab order is fixed, not DOM order: upper card → lower card → ข้าม → ปิด → เลิกทำ (header, when enabled), so the cards stay first. Review state is in memory only. After an answer the answered pair stays on screen for `ANSWER_HOLD_MS` (800 ms, `src/lib/review.ts`) with the chosen card marked ✓, the other dimmed, and cards + skip `aria-disabled` (not `disabled`, so focus stays) — a repeated tap or held key cannot answer the next pair; close/Escape always work and cancel the hold timer.
- Delete is immediate: no confirm dialog, never `window.confirm`.
- UI text in Thai unless told otherwise.

## Visual Direction (G — frosted glass on pastel light, one theme)
- The app is **light only** (PO decision 2026-11-25, which reverses the dark-only decision of 2026-11-02): one token set, `color-scheme: light`, and no second theme. `scripts/verify-v2.sh` V2-16 (`src`) and V2-17 (the built CSS) fail on a `prefers-color-scheme` dark media query, a dark variant on a class, or a dark `color-scheme`. The OS theme never changes the app.
  - Tailwind v4 scans **every file in the repo** (docs, scripts, comments) for class candidates: a dark-variant class spelled out anywhere ships as a utility inside a media query. Never write one, not even in docs; scripts that need one build the string at run time (see `verify-v2.selftest.sh`).
- Mood: frosted glass sheets over a pale lavender page with three soft pastel lights behind them. Calm, light, and colour only where it means something.
- Every colour has one job:
  - primary (violet) = the app and deciding: "เพิ่มงาน", "ตรวจลำดับ", "อีกรอบ". Always a fill with `on-primary` text.
  - time (crimson) = time that needs attention: the overdue badge fill (with `on-time` text) and the dot in the "วันนี้" badge. Nothing else.
  - ink = all main text, glyphs and every focus ring; muted = secondary text, placeholder, done tasks (+ strikethrough).
  - the blob colours (peach, lavender, mint) are decoration only: never text, never a signal.
- Surfaces — four kinds, each a utility defined in `src/index.css`:

  | utility | what it is | where |
  |---|---|---|
  | `glass` | translucent fill + 1px light edge + shadow + `backdrop-filter: blur(18px) saturate(150%)` | **outer surfaces only**: header bar, task rows, both review cards, and buttons sitting directly on the page ("ข้าม") |
  | `chip` | the same translucent fill + edge, **no blur, no shadow**; hover = well fill; disabled = no fill, no edge | buttons *inside* a glass surface: ↑ ↓ ✓ ✕ in a row, "เลิกทำ"/"ทำซ้ำ" in the header, ↩ ✕ in done rows |
  | `well` | denser white sheet + 1px ink-tinted edge | the text box, "+ กำหนดส่ง", the "วันนี้" badge, the date editor and its date field, the rename field, done rows, the counter, the newer-version notice |
  | `well-dashed` | `well` with a dashed edge | `EmptyState` |

  - **Never blur inside blur.** Nothing inside a `glass` surface may itself be `glass` (test SG-01). A button inside glass is a `chip`, or a solid fill: "เสร็จ" in the date editor is `bg-ink text-on-ink` because a chip is invisible on a well (PO 2026-11-29). Text that is pressable — the title (rename) button, ⠿, "ลบกำหนดส่ง" — is plain text on the surface with no fill (hover `bg-ink/10`), neither glass nor chip (test SG-03).
  - **Never rely on CSS order to override a surface utility.** If a variation of `glass` / `well` / `chip` is needed and no variant expresses it, make a complete utility of its own (like `well-dashed`) or put the state inside the `@utility` block (like `chip`'s `:hover` / `:disabled`). Do not stack a second utility on top and hope it wins.
- The lights: three blurred circles (`blob`, `aria-hidden`, `pointer-events-none`, never focusable) behind the page — peach top-left, lavender middle-right, mint bottom-left. In the review mode the mode has its own set, centred vertically on the gap between the two cards and mirrored top/bottom, so neither card picks up more colour than the other.
- Both review cards always use the same classes and the same height (a grid of two `1fr` rows, test SG-02), so neither colour nor size favours an answer.
- **Required solid fallback** (V2-19 checks both blocks exist in `src/index.css`): under `@media (prefers-reduced-transparency: reduce)` and under `@supports not (backdrop-filter …)` the glass fill becomes solid #f8f6fc, the blur is removed, the blobs are hidden, and a `chip` becomes opaque white with a `muted` edge (8.5:1 against the row; its hover is the row colour, its disabled state stays empty). Why it is required: translucent glass over coloured lights is only readable because of the blur — without it (user setting, or a browser that cannot blur) text would sit on raw colour. The fallback rules are unlayered CSS, so they beat the utilities by cascade layer, not by order.
- Due-date badges (`DueBadgeLabel`, `text-sm font-semibold`, corners `rounded-[14px]` so a badge that wraps to two lines on a narrow screen is a rounded box, not a tall capsule) — **exactly the same in the list and on a review card** (test S3-11 compares the class names):

  | badge | style |
  |---|---|
  | overdue "เลยกำหนด N วัน" | `bg-time text-on-time` fill |
  | today "วันนี้" | `well` + `text-ink` + a decorative 8px `bg-time` dot (`aria-hidden`) |
  | tomorrow "พรุ่งนี้" / later "24 ต.ค." | `text-muted`, no fill |

  Every state has words; colour is never the only signal (AC-12.4).
- Radius: rows 18px, review cards 26px, text box and date editor 16px, date field and rename field 12px, title button 10px, badges and the due-date button 14px, round buttons / pills / counter 999px. The header bar is full width with square corners.
- Focus rings are ink everywhere (2px, offset 2px; 2.5px / offset 4px on the review cards).
- Contrast (measured in the browser, MANUAL_QA M-40): text ≥ 4.5:1 and glyphs / focus rings ≥ 3:1 over each of the three lights and over the bare page. It depends on the lights staying pale and behind a blurred sheet — re-measure after changing a blob colour, its opacity, the glass alpha or the blur.
- All colours come from tokens in `src/index.css`. Components never contain hex values or Tailwind palette colours (gray-500 etc.).
- Font: IBM Plex Sans Thai 400/500/600/700 (Google Fonts link in `index.html`), fallback system-ui, sans-serif; line-height 1.5.

Tokens (declared in `src/index.css` with `@theme static` — `static` keeps tokens no class uses yet; one value per token, use as `bg-page`, `text-ink`, `bg-primary` …). `scripts/verify-v2.sh` V2-14 fails on any hex or Tailwind palette colour in `src/components` or `src/App.tsx`:

| token | value | used for |
|---|---|---|
| page | #efeaf6 | page background |
| glass / glass-edge | rgba(255,255,255,.5) / rgba(255,255,255,.75) | `glass` and `chip` fill and edge (solid #f8f6fc in the fallback) |
| well / well-edge | rgba(255,255,255,.7) / rgba(26,21,48,.12) | `well` fill and edge |
| ink | #1a1530 | main text, glyphs, focus rings, the "เสร็จ" fill |
| on-ink | #ffffff | text on an ink fill |
| muted | #4a4560 | secondary text, placeholder, done tasks, chip edge in the fallback |
| disabled | rgba(26,21,48,.28) | glyph / text of a disabled button |
| primary / on-primary | #5b3df5 / #ffffff | primary buttons and their text |
| time / on-time | #d1004f / #ffffff | see the rules above |
| blob-peach / blob-lavender / blob-mint | #ffb4a2 / #b8a9ff / #9ff0d0 | the decorative lights |
| `--shadow-glass` | 0 8px 24px rgba(60,40,120,.12) | shadow of `glass` |

## Testing Conventions
- Put the requirement ID in the test name — v2 uses the AC ids from `docs/PRD-v2.md` (e.g. `it('AC-7.2 swaps the pair and advances', …)`); MVP1 tests keep their P1-xx / P2-xx ids.
- Colocate `*.test.ts(x)` with the file under test; query by role + accessible name taken from `labels`.
- Tests run with `TZ=Asia/Bangkok` (`vite.config.ts` → `test.env`); for date logic use `vi.useFakeTimers({ toFake: ['Date'] })` + `vi.setSystemTime`.
- No `.skip` / `.only` / `.todo`. Never weaken a test to make it pass — fix the code or ask.
- jsdom has no layout: mouse dragging and keyboard reordering cannot be proven by tests. Never claim them as tested; list them for manual browser checks in `docs/MANUAL_QA.md`. jsdom also does not blur a focused button when it becomes `disabled`, so focus-related assertions cannot catch a `disabled` vs `aria-disabled` mix-up — assert the attribute instead.
- Date field in tests: `fireEvent.change(input, { target: { value: 'YYYY-MM-DD' } })` stands for picking a date (and `''` for a half-typed one). jsdom cannot show the browser's segment editing — that is manual (MANUAL_QA M-33).
- A test that needs another timezone uses `vi.stubEnv('TZ', …)` + `vi.unstubAllEnvs()` and first asserts `getTimezoneOffset()` so a switch that did not take effect cannot pass silently.
- A test that starts a pointer drag must end it and then wait ~60ms: dnd-kit keeps a click-swallowing listener on `document` for 50ms, which can eat clicks in the next test.
- Manual checks in a real browser (what slice 4 and G taught):
  - The app's browser pane throttles a page while the pane is hidden (1–3 frames/s): dnd-kit's keyboard and pointer dragging stall, fps numbers mean nothing, and `element.blur()` from a script fires no blur event. Check `tabs_context` first; if the pane is hidden, measure drags and fps in Chrome (Claude in Chrome) instead.
  - The Chrome tool's `left_click_drag` jumps from start to end in one move, so dnd-kit picks the row up and then cancels (on `main` too). To test a real reorder, send pointer events from a script one frame at a time and, after `pointerup`, dispatch the `click` a browser would fire on the common ancestor of the press and release targets — that is how "a drop never opens the title field" was proven (MANUAL_QA M-36).
  - Read the live region a second or so after a drag ends: the cancel / drop announcement comes after the pick-up one.
- Tests that need fake `setTimeout` (review-mode hold): use `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })` — never fake `setImmediate` (React's scheduler uses it in Node and rendering stalls) — plus `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`, and advance inside `act`. `src/test/setup.ts` stubs a `jest` global so @testing-library/react advances vitest's clock after each event; without it user-event hangs.
- MVP1 tests (P1-xx, P2-xx) must keep passing through v2. If one legitimately no longer applies, stop and ask before changing it.
- When a PO decision changes behaviour that existing tests pin (e.g. US-18, new task on top): update the expected values test by test with the id kept and the description corrected; never change shared helpers (`setup`, `addTasks`, `openWith`) to hide the change; and if a test's action became a no-op (↑ on the new top row, ↩ of a task already last), re-target it so it still exercises a real change — a vacuous pass is a weakened test.
- Manual undo checks: the history is session-only (AC-15.8), so after a reload perform a new action before testing ⌘Z.

## Scope guards
- `scripts/verify-phase0.sh` and `scripts/verify-phase2.sh` are retired snapshots. verify-phase2 now fails by design (its P2-43 greps for "deadline", which v2 adds); don't edit them to pass and don't use them as a gate for v2 work.
- v2 has its own `scripts/verify-v2.sh` with a self-test, written in slice 0 and extended per slice.

## Workflow
1. Work one slice at a time, in the order in `docs/DEV_PLAN.md`. Propose a plan first (Plan Mode) and wait for approval.
2. Write tests first from the AC in `docs/PRD-v2.md`, see them fail, then implement.
3. Before saying a slice is done: `npm test -- --run`, the shuffled run ×3, `npm run build`, `npm run lint`, and `scripts/verify-v2.sh`. When a slice starts, add its `SLICE_<n>` id list to verify-v2 and bump `LATEST_SLICE`.
4. Keep changes scoped to the current slice; one slice = one commit (plus a separate commit for verify-script changes). A fix to a shipped slice gets a `fix(v2):` commit and its own test ids appended to that slice's `SLICE_<n>` list. A PO change to shipped behaviour gets a new US/AC in `docs/PRD-v2.md` and its ids appended to the `SLICE_<n>` of the code it changes (US-18 → `SLICE_2`). A visual-direction guard test (`SG-xx`) does the same: SG-01 → `SLICE_3`, SG-02 → `SLICE_1`, SG-03 → `SLICE_4`.
5. Summarize what changed and anything not yet meeting the AC, and update `docs/DEV_PLAN.md`.
