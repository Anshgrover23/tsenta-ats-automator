import { chromium } from "playwright";
import { sampleProfile } from "./profile";
import type { ApplicationResult, UserProfile } from "./types";
import type { ATSAdapter } from "./platforms/types";
import { acmeAdapter } from "./platforms/acme";
import { globexAdapter } from "./platforms/globex";
import { initechAdapter } from "./platforms/initech";

/**
 * Registry: URL path pattern -> adapter. Used to resolve which ATS we're on.
 * String pattern matches against full URL (e.g. "3940"); RegExp matches pathname.
 */
const ADAPTER_REGISTRY: Array<{ pattern: RegExp | string; adapter: ATSAdapter }> = [
  { pattern: /acme\.html/i, adapter: acmeAdapter },
  { pattern: /globex\.html/i, adapter: globexAdapter },
  { pattern: "3940", adapter: initechAdapter },
];

function getAdapterForUrl(url: string): ATSAdapter | null {
  try {
    const pathname = new URL(url).pathname;
    for (const { pattern, adapter } of ADAPTER_REGISTRY) {
      const match = typeof pattern === "string" ? url.includes(pattern) : pattern.test(pathname);
      if (match) return adapter;
    }
  } catch {
    // invalid url
  }
  return null;
}

const BASE_URL = "http://localhost:3939";

const DEFAULT_RESUME_PATH = "fixtures/sample-resume.pdf";

/** Set SHOW_BROWSER=1 or HEADLESS=0 to see the browser window and watch both forms. */
const headless = !(process.env.SHOW_BROWSER === "1" || process.env.HEADLESS === "0");

async function applyToJob(
  url: string,
  profile: UserProfile
): Promise<ApplicationResult> {
  const startTime = Date.now();
  const adapter = getAdapterForUrl(url);

  if (!adapter) {
    return {
      success: false,
      error: `No adapter registered for URL: ${url}`,
      durationMs: Date.now() - startTime,
    };
  }

  console.log("  Launching browser...");
  const browser = await chromium.launch({ headless });

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    console.log(`  Navigating to ${url}...`);
    await page.goto(url, { waitUntil: "domcontentloaded" });

    const result = await adapter.fillAndSubmit(page, profile, {
      resumePath: DEFAULT_RESUME_PATH,
    });

    await context.close();
    return result;
  } finally {
    await browser.close();
  }
}

async function main() {
  const THIRD_ATS_URL = "http://localhost:3940/";
  const includeThird = process.env.RUN_THIRD_ATS === "1";
  const targets = [
    { name: "Acme Corp", url: `${BASE_URL}/acme.html` },
    { name: "Globex Corporation", url: `${BASE_URL}/globex.html` },
    ...(includeThird ? [{ name: "Initech Inc", url: THIRD_ATS_URL }] : []),
  ];

  if (headless) {
    console.log("Tip: run with SHOW_BROWSER=1 to see the browser.\n");
  }
  if (!includeThird) {
    console.log("Tip: to include the third form (Initech), run `npm run serve:third` then `RUN_THIRD_ATS=1 npm start`.\n");
  }

  for (const target of targets) {
    console.log(`\n--- Applying to ${target.name} ---`);

    try {
      const result = await applyToJob(target.url, sampleProfile);

      if (result.success) {
        console.log(`  Application submitted!`);
        console.log(`  Confirmation: ${result.confirmationId}`);
        console.log(`  Duration: ${result.durationMs}ms`);
      } else {
        console.error(`  Failed: ${result.error}`);
      }
    } catch (err) {
      console.error(`  Fatal error:`, err);
    }
  }
}

main();
