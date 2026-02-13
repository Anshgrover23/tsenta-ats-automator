import type { UserProfile } from "../types";

export type PlatformId = "acme" | "globex" | "initech";

/**
 * Map profile education to form-specific option values.
 * Acme/Initech use same values as profile; Globex uses short codes.
 */
export function mapEducation(profile: UserProfile, platform: PlatformId): string {
  const map: Record<UserProfile["education"], string> =
    platform === "globex"
      ? {
          "high-school": "hs",
          associates: "assoc",
          bachelors: "bs",
          masters: "ms",
          phd: "phd",
        }
      : {
          "high-school": "high-school",
          associates: "associates",
          bachelors: "bachelors",
          masters: "masters",
          phd: "phd",
        };
  return map[profile.education];
}

/**
 * Map profile experience level to form-specific option values.
 * Acme/Initech use "0-1", "1-3", etc.; Globex uses intern, junior, mid, senior, staff.
 */
export function mapExperience(profile: UserProfile, platform: PlatformId): string {
  const map: Record<UserProfile["experienceLevel"], string> =
    platform === "globex"
      ? {
          "0-1": "intern",
          "1-3": "junior",
          "3-5": "mid",
          "5-10": "senior",
          "10+": "staff",
        }
      : {
          "0-1": "0-1",
          "1-3": "1-3",
          "3-5": "3-5",
          "5-10": "5-10",
          "10+": "10+",
        };
  return map[profile.experienceLevel];
}

/**
 * Map profile referral source to form dropdown values.
 * Acme/Initech use "company-website"; Globex uses "website", "board", etc.
 */
export function mapReferral(profile: UserProfile, platform: PlatformId): string {
  const s = profile.referralSource.toLowerCase();
  if (platform === "globex") {
    const globexMap: Record<string, string> = {
      linkedin: "linkedin",
      "company-website": "website",
      website: "website",
      "job-board": "board",
      board: "board",
      referral: "referral",
      university: "university",
      other: "other",
    };
    return globexMap[s] ?? "linkedin";
  }
  const acmeMap: Record<string, string> = {
    linkedin: "linkedin",
    "company-website": "company-website",
    website: "company-website",
    "job-board": "job-board",
    indeed: "job-board",
    referral: "referral",
    university: "university",
    other: "other",
  };
  return acmeMap[s] ?? "linkedin";
}

/** Company display names used in cover letter text per platform. */
const COVER_LETTER_COMPANY: Record<PlatformId, string> = {
  acme: "Acme Corp",
  globex: "Globex Corporation",
  initech: "Initech Inc",
};

/**
 * Return cover letter text with the company name appropriate for the platform.
 * Profile stores Acme-specific text; we substitute the company name for other platforms.
 */
export function mapCoverLetter(profile: UserProfile, platform: PlatformId): string {
  const company = COVER_LETTER_COMPANY[platform];
  const base = profile.coverLetter;
  if (platform === "acme") return base;
  return base.replace(/Acme Corp/g, company);
}

/**
 * Profile skill names to Globex chip data-skill values.
 * Used to click the right chips on Globex form.
 */
const SKILL_TO_CHIP: Record<string, string> = {
  javascript: "js",
  js: "js",
  typescript: "ts",
  ts: "ts",
  python: "py",
  py: "py",
  react: "react",
  node: "node",
  "node.js": "node",
  nodejs: "node",
  sql: "sql",
  git: "git",
  docker: "docker",
  aws: "aws",
  graphql: "graphql",
};

/**
 * Return list of Globex data-skill values for the profile's skills.
 */
export function mapSkillsForGlobex(profile: UserProfile): string[] {
  return profile.skills
    .map((s) => SKILL_TO_CHIP[s.toLowerCase()] ?? s.toLowerCase())
    .filter(Boolean);
}

/**
 * Acme uses checkbox values that match profile skills (e.g. "javascript", "react").
 * Return profile skills as-is for Acme checkbox values; only normalize to match Acme's option values.
 */
const ACME_SKILL_VALUES = [
  "javascript",
  "typescript",
  "python",
  "react",
  "nodejs",
  "sql",
  "git",
  "docker",
];

export function mapSkillsForAcme(profile: UserProfile): string[] {
  return profile.skills
    .map((s) => {
      const lower = s.toLowerCase();
      if (lower === "node.js") return "nodejs";
      return lower;
    })
    .filter((v) => ACME_SKILL_VALUES.includes(v));
}

/**
 * Parse location string to city for Globex "City" field.
 * e.g. "San Francisco, CA" -> "San Francisco"
 */
export function mapLocationToCity(profile: UserProfile): string {
  const loc = profile.location.trim();
  const comma = loc.indexOf(",");
  return comma > 0 ? loc.slice(0, comma).trim() : loc;
}
