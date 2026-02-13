import type { Page } from "playwright";
import type { ApplicationResult, UserProfile } from "../types";
import type { ATSAdapter, AdapterOptions } from "./types";
import {
  mapEducation,
  mapExperience,
  mapReferral,
  mapCoverLetter,
  mapSkillsForAcme,
} from "../lib/value-mappers";
import {
  fillText,
  fillSelect,
  setCheckbox,
  setRadio,
  fillFile,
  clickButton,
} from "../lib/field-handlers";
import { readingPause } from "../lib/human-like";

async function switchTab(page: Page, tabName: string): Promise<void> {
  await page.locator(".tabs .tab[data-tab='" + tabName + "']").click();
  await page.locator("#t-panel-" + tabName).waitFor({ state: "visible" });
}

export const initechAdapter: ATSAdapter = {
  name: "Initech Inc",

  async fillAndSubmit(page, profile, options) {
    const startTime = Date.now();
    const resumePath = options?.resumePath ?? "fixtures/sample-resume.pdf";

    try {
      // —— Tab: Personal ——
      await readingPause();
      await fillText(page, "#t-fname", profile.firstName);
      await fillText(page, "#t-lname", profile.lastName);
      await fillText(page, "#t-email", profile.email);
      await fillText(page, "#t-phone", profile.phone);
      await fillText(page, "#t-location", profile.location);
      if (profile.linkedIn) await fillText(page, "#t-linkedin", profile.linkedIn);
      if (profile.portfolio) await fillText(page, "#t-portfolio", profile.portfolio);

      // —— Tab: Experience ——
      await switchTab(page, "experience");
      await readingPause();
      await fillFile(page, "#t-resume", resumePath);
      await fillSelect(page, "#t-experience", mapExperience(profile, "initech"));
      await fillSelect(page, "#t-education", mapEducation(profile, "initech"));
      await fillText(page, "#t-school", profile.school);
      const initechSkills = mapSkillsForAcme(profile);
      for (const value of initechSkills) {
        await setCheckbox(page, `#t-skills input[name="skills"][value="${value}"]`, true);
      }

      // —— Tab: Additional ——
      await switchTab(page, "additional");
      await readingPause();
      await setRadio(page, "t-work-auth", profile.workAuthorized ? "yes" : "no");
      await fillText(page, "#t-start-date", profile.earliestStartDate, { humanTyping: false });
      if (profile.salaryExpectation) await fillText(page, "#t-salary", profile.salaryExpectation);
      await fillSelect(page, "#t-referral", mapReferral(profile, "initech"));
      await fillText(page, "#t-cover", mapCoverLetter(profile, "initech"));
      await setCheckbox(page, "#t-consent", true);

      await clickButton(page, "#t-submit");

      await page.locator("#t-success.visible").waitFor({ state: "visible", timeout: 8000 });
      const refEl = page.locator("#t-confirmation");
      await refEl.waitFor({ state: "visible", timeout: 3000 });
      const confirmationId = (await refEl.textContent())?.trim() ?? undefined;

      const durationMs = Date.now() - startTime;
      return {
        success: true,
        confirmationId,
        durationMs,
      };
    } catch (err) {
      const durationMs = Date.now() - startTime;
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
        durationMs,
      };
    }
  },
};
