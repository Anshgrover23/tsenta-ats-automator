import type { Page } from "playwright";
import type { ApplicationResult, UserProfile } from "../types";

export interface AdapterOptions {
  resumePath: string;
}

/**
 * Platform adapter interface. Each ATS implements this;
 * orchestrator resolves adapter by URL and calls fillAndSubmit.
 */
export interface ATSAdapter {
  name: string;
  fillAndSubmit(
    page: Page,
    profile: UserProfile,
    options?: AdapterOptions
  ): Promise<ApplicationResult>;
}
