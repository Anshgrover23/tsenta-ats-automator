# Tsenta ATS Automator

Playwright automation that fills job application forms across multiple ATS platforms (Acme, Globex, Initech) using a single candidate profile. TypeScript + Playwright.

---

## Demo

<!-- Placeholder: add your demonstrating video link here -->

**[Demo video will be added here]**

---

## Quick start

```bash
npm install
npx playwright install chromium
npm run serve    # terminal 1: mock forms on :3939
npm start        # terminal 2: run automator
```

Third form (Initech): run `npm run serve:third` in another terminal, then `RUN_THIRD_ATS=1 npm start`. By default only Acme and Globex run. Use `SHOW_BROWSER=1` to watch the browser.

---

## Architecture and design

See **[DESIGN.md](DESIGN.md)** for:

- How the code is structured and why
- Trade-offs and hardest part
- AI tools used and generic ATS plan
