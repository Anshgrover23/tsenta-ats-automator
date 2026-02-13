import type { Page } from "playwright";
import { randomDelay, typeWithVariableSpeed, hoverBeforeClick } from "./human-like";

/**
 * Fill a text input with human-like typing and optional delay before/after.
 */
export async function fillText(
  page: Page,
  selector: string,
  value: string,
  options?: { humanTyping?: boolean }
): Promise<void> {
  await randomDelay(80, 180);
  const locator = page.locator(selector);
  await hoverBeforeClick(locator);
  if (options?.humanTyping !== false) {
    await typeWithVariableSpeed(locator, value);
  } else {
    await locator.fill(value);
  }
}

/**
 * Select a dropdown option by value. Uses hover + click for the select.
 */
export async function fillSelect(
  page: Page,
  selector: string,
  value: string
): Promise<void> {
  await randomDelay(80, 180);
  const locator = page.locator(selector);
  await hoverBeforeClick(locator);
  await locator.selectOption(value);
}

/**
 * Set a checkbox (check it). Clicks the checkbox after hover.
 */
export async function setCheckbox(
  page: Page,
  selector: string,
  checked: boolean
): Promise<void> {
  await randomDelay(60, 140);
  const locator = page.locator(selector);
  await hoverBeforeClick(locator);
  const current = await locator.isChecked();
  if (current !== checked) await locator.click();
}

/**
 * Set a radio by value within a name group.
 */
export async function setRadio(
  page: Page,
  name: string,
  value: string
): Promise<void> {
  await randomDelay(60, 140);
  const locator = page.locator(`input[type="radio"][name="${name}"][value="${value}"]`);
  await hoverBeforeClick(locator);
}

/**
 * Set file input via path (e.g. resume).
 */
export async function fillFile(
  page: Page,
  selector: string,
  filePath: string
): Promise<void> {
  await randomDelay(80, 180);
  await page.locator(selector).setInputFiles(filePath);
}

/**
 * Sync typeahead: type query, wait for dropdown, click option by exact text.
 */
export async function fillTypeaheadSync(
  page: Page,
  inputSelector: string,
  optionText: string
): Promise<void> {
  await randomDelay(80, 180);
  const input = page.locator(inputSelector);
  await hoverBeforeClick(input);
  await typeWithVariableSpeed(input, optionText);
  await page.locator("#school-dropdown").waitFor({ state: "visible", timeout: 2000 });
  await page.locator("#school-dropdown").getByText(optionText, { exact: true }).click();
}

/**
 * Async typeahead: type query, wait for spinner to disappear and results to appear, click by text.
 */
export async function fillTypeaheadAsync(
  page: Page,
  inputSelector: string,
  optionText: string
): Promise<void> {
  await randomDelay(80, 180);
  const input = page.locator(inputSelector);
  await hoverBeforeClick(input);
  const prefix = optionText.slice(0, Math.min(8, optionText.length));
  await typeWithVariableSpeed(input, prefix);
  await page.locator("#g-school-spinner.loading").waitFor({ state: "hidden", timeout: 10000 });
  await page.locator("#g-school-results.open").waitFor({ state: "visible", timeout: 3000 });
  await randomDelay(100, 250);
  await hoverBeforeClick(page.locator("#g-school-results li", { hasText: optionText }).first());
}

/**
 * Select skills by clicking chips with matching data-skill (Globex).
 */
export async function setChipSkills(
  page: Page,
  containerSelector: string,
  dataSkillValues: string[]
): Promise<void> {
  for (const skill of dataSkillValues) {
    await randomDelay(80, 160);
    const chip = page.locator(`${containerSelector} .chip[data-skill="${skill}"]`);
    const count = await chip.count();
    if (count === 0) continue;
    await hoverBeforeClick(chip.first());
  }
}

/**
 * Set range slider value. Fill with number then dispatch input so display updates.
 */
export async function setSlider(
  page: Page,
  selector: string,
  value: number
): Promise<void> {
  await randomDelay(80, 180);
  const locator = page.locator(selector);
  await locator.hover();
  await randomDelay(50, 120);
  await locator.fill(String(value));
  await page.evaluate(
    ({ sel, val }) => {
      const el = document.querySelector(sel) as HTMLInputElement;
      if (el) {
        el.value = String(val);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    },
    { sel: selector, val: value }
  );
}

/**
 * Toggle switch (Globex): click to flip. data-value "true" = on. We need to click if we need "true" and it's "false", or vice versa.
 */
export async function toggleSwitch(
  page: Page,
  toggleSelector: string,
  desiredValue: boolean
): Promise<void> {
  await randomDelay(80, 160);
  const toggle = page.locator(toggleSelector);
  const current = await toggle.getAttribute("data-value");
  const currentBool = current === "true";
  if (currentBool !== desiredValue) {
    await hoverBeforeClick(toggle);
  }
}

/**
 * Click a button (e.g. Next, Submit) with hover and delay.
 */
export async function clickButton(page: Page, selector: string): Promise<void> {
  await randomDelay(100, 220);
  await hoverBeforeClick(page.locator(selector));
}
