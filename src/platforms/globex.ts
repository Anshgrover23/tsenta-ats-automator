import type { Page } from "playwright";
import type { ApplicationResult, UserProfile } from "../types";
import type { ATSAdapter, AdapterOptions } from "./types";
import {
  mapEducation,
  mapExperience,
  mapReferral,
  mapCoverLetter,
  mapSkillsForGlobex,
  mapLocationToCity,
} from "../lib/value-mappers";
import {
  fillText,
  fillSelect,
  fillFile,
  fillTypeaheadAsync,
  setChipSkills,
  setSlider,
  toggleSwitch,
  clickButton,
  setCheckbox,
} from "../lib/field-handlers";
import { readingPause } from "../lib/human-like";

async function expandSection(page: Page, sectionTitle: string): Promise<void> {
  const header = page.locator(".section-header").filter({ hasText: sectionTitle });
  const isOpen = await header.evaluate((el) => el.classList.contains("open"));
  if (!isOpen) await header.click();
}

export const globexAdapter: ATSAdapter = {
  name: "Globex Corporation",

  async fillAndSubmit(page, profile, options) {
    const startTime = Date.now();
    const resumePath = options?.resumePath ?? "fixtures/sample-resume.pdf";

    try {
      // —— Contact Details (first section often open) ——
      await readingPause();
      await expandSection(page, "Contact Details");
      await fillText(page, "#g-fname", profile.firstName);
      await fillText(page, "#g-lname", profile.lastName);
      await fillText(page, "#g-email", profile.email);
      await fillText(page, "#g-phone", profile.phone);
      await fillText(page, "#g-city", mapLocationToCity(profile));
      if (profile.linkedIn) await fillText(page, "#g-linkedin", profile.linkedIn);
      if (profile.portfolio) await fillText(page, "#g-website", profile.portfolio);

      // —— Qualifications ——
      await readingPause();
      await expandSection(page, "Qualifications");
      await fillFile(page, "#g-resume", resumePath);
      await fillSelect(page, "#g-experience", mapExperience(profile, "globex"));
      await fillSelect(page, "#g-degree", mapEducation(profile, "globex"));
      await fillTypeaheadAsync(page, "#g-school", profile.school);
      const chipSkills = mapSkillsForGlobex(profile);
      await setChipSkills(page, "#g-skills", chipSkills);

      // —— Additional Information ——
      await readingPause();
      await expandSection(page, "Additional Information");
      await toggleSwitch(page, "#g-work-auth-toggle", profile.workAuthorized);
      await toggleSwitch(page, "#g-visa-toggle", profile.requiresVisa);
      await fillText(page, "#g-start-date", profile.earliestStartDate, { humanTyping: false });
      const salary = profile.salaryExpectation ? parseInt(profile.salaryExpectation, 10) : 80000;
      if (!Number.isNaN(salary)) await setSlider(page, "#g-salary", salary);
      await fillSelect(page, "#g-source", mapReferral(profile, "globex"));
      await fillText(page, "#g-motivation", mapCoverLetter(profile, "globex"));
      await setCheckbox(page, "#g-consent", true);
      await clickButton(page, "#globex-submit");

      await page.locator("#globex-confirmation").waitFor({ state: "visible", timeout: 10000 });
      const refEl = page.locator("#globex-ref");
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
