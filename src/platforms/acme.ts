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
  fillTypeaheadSync,
  clickButton,
} from "../lib/field-handlers";
import { readingPause } from "../lib/human-like";

export const acmeAdapter: ATSAdapter = {
  name: "Acme Corp",

  async fillAndSubmit(page, profile, options) {
    const startTime = Date.now();
    const resumePath = options?.resumePath ?? "fixtures/sample-resume.pdf";

    try {
      // —— Step 1: Personal Information ——
      await readingPause();
      await fillText(page, "#first-name", profile.firstName);
      await fillText(page, "#last-name", profile.lastName);
      await fillText(page, "#email", profile.email);
      await fillText(page, "#phone", profile.phone);
      await fillText(page, "#location", profile.location);
      if (profile.linkedIn) await fillText(page, "#linkedin", profile.linkedIn);
      if (profile.portfolio) await fillText(page, "#portfolio", profile.portfolio);
      await clickButton(page, ".form-step.active .form-actions .btn-primary");

      // —— Step 2: Experience & Education ——
      await readingPause();
      await fillFile(page, "#resume", resumePath);
      await fillSelect(page, "#experience-level", mapExperience(profile, "acme"));
      await fillSelect(page, "#education", mapEducation(profile, "acme"));
      await fillTypeaheadSync(page, "#school", profile.school);
      const acmeSkills = mapSkillsForAcme(profile);
      for (const value of acmeSkills) {
        await setCheckbox(page, `input[name="skills"][value="${value}"]`, true);
      }
      await clickButton(page, ".form-step.active .form-actions .btn-primary");

      // —— Step 3: Additional Questions ——
      await readingPause();
      await setRadio(page, "workAuth", profile.workAuthorized ? "yes" : "no");
      const visaVisible = await page.locator("#visa-sponsorship-group").isVisible();
      if (visaVisible) {
        await setRadio(page, "visaSponsorship", profile.requiresVisa ? "yes" : "no");
      }
      await fillText(page, "#start-date", profile.earliestStartDate, { humanTyping: false });
      if (profile.salaryExpectation) {
        await fillText(page, "#salary-expectation", profile.salaryExpectation);
      }
      await fillSelect(page, "#referral", mapReferral(profile, "acme"));
      await fillText(page, "#cover-letter", mapCoverLetter(profile, "acme"));
      await clickButton(page, ".form-step.active .form-actions .btn-primary");

      // —— Step 4: Review & Submit ——
      await readingPause();
      await setCheckbox(page, "#terms-agree", true);
      await clickButton(page, "#submit-btn");

      await page.locator("#success-page").waitFor({ state: "visible", timeout: 5000 });
      const confirmationEl = page.locator("#confirmation-id");
      await confirmationEl.waitFor({ state: "visible", timeout: 3000 });
      const confirmationId = (await confirmationEl.textContent())?.trim() ?? undefined;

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
