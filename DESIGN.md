# Design Write-Up

## How I structured the code and why

Strategy-style adapter per ATS, shared lib for filling and behavior. That way “which form” and “how to fill it” stay separate.

- **`automator.ts`** - Resolves adapter by URL, launches browser, navigates, calls `fillAndSubmit`. Logs so you see launch + navigate per form.
- **`platforms/*.ts`** - One adapter per form (Acme, Globex, Initech). Each knows its selectors and flow; all use the same helpers.
- **`lib/`** - `value-mappers` (profile → form-specific values + company-wise cover letter), `human-like` (delays, variable typing, hover-before-click), `field-handlers` (fillText, fillSelect, typeaheads, slider, etc.). Adapters stay thin.

Platform = URL (registry). New ATS = new adapter file + one registry entry + one target. Third form (Initech) is in `third-ats/`; run `npm run serve:third` then `npm start` for all three.

---

## Trade-offs (given the time constraint)

- One adapter per form, no full POM - kept the surface small.
- One browser per form - isolation, no shared state; a bit more startup.
- Headless by default; `SHOW_BROWSER=1` to watch.
- Generic AI path (snapshot → LLM → execute) is designed but not in this repo; we can add it if we want.

---

## Hardest part

Globex async typeahead: results come back delayed and shuffled, so I wait for the spinner/results then find by **text** (e.g. “Stanford University”), not by index. Globex chips: profile has “javascript”/“typescript”, form has `data-skill="js"`/`"ts"` - value mapper normalizes. That led to the idea of a generic AI path for forms with unknown/custom labels (plan below, not implemented).

---

## AI tools / assistants I used

- **Ideation:** ChatGPT, Cursor Ask - research and form-pattern ideas (~15 min).
- **Implementation:** Cursor in Plan mode first, then 1–2 iterations in Agent (~25 min), then browser/log tweaks (~10 min), plus my own tinkering (cover letter, this doc).
- **Stack:** Playwright, TypeScript, tsx. No AI in the runtime; the “generic ATS” idea would need an LLM (Gemini, OpenAI, Claude, etc.) if we implement it.

---

## Generic ATS plan (not in this code)

For forms we haven’t seen: snapshot the page (e.g. `page.accessibility.snapshot()`), send snapshot + profile schema to an LLM, get a fill plan (which element gets which field), run it and log each step. Prompt for API key in terminal if unset. This repo doesn’t include that; it’s a plan we can add.
