import { test, expect } from "@playwright/test";
import { single } from "./fixture";
test("local MIDI import, playback, seek and recovery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  const input = page.locator("input[type=file]");
  const file = {
    name: "fixture.mid",
    mimeType: "audio/midi",
    buffer: Buffer.from(single),
  };
  await input.setInputFiles(file);
  await expect(page.getByRole("status")).toContainText("fixture.mid");
  // Middle C is white key 23 (zero-based). Sample below the black keys.
  const middleC = () =>
    page
      .locator("canvas")
      .evaluate((canvas) =>
        Array.from(
          (canvas as HTMLCanvasElement)
            .getContext("2d")!
            .getImageData(868, 1040, 1, 1).data,
        ),
      );
  await expect.poll(middleC).toEqual([180, 154, 255, 255]);
  const slider = page.getByRole("slider");
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => slider.inputValue()).not.toBe("0");
  await page.getByRole("button", { name: "Pause" }).click();
  await slider.press("End");
  await expect.poll(middleC).toEqual([236, 235, 245, 255]);
  await expect(slider).toHaveValue("2");
  await input.setInputFiles({ ...file, buffer: Buffer.from([1]) });
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(slider).toHaveValue("2");
  await input.setInputFiles(file);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(slider).toHaveValue("0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});
