import { expect, test } from "@playwright/test";
for (const width of [390, 1280]) {
  test("empty shell at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "No performance loaded" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Export/ })).toBeDisabled();
    await page.getByText("Synchronization").press("Enter");
    await expect(page.getByText(/Audio offset/)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
test("report MP4 encoder capabilities", async ({ page, browser }) => {
  await page.goto("/");
  const support = await page.evaluate(async () => ({
    avc:
      typeof VideoEncoder === "undefined"
        ? "missing"
        : (
            await VideoEncoder.isConfigSupported({
              codec: "avc1.42001f",
              width: 640,
              height: 360,
              framerate: 30,
              bitrate: 1000000,
            })
          ).supported,
    aac:
      typeof AudioEncoder === "undefined"
        ? "missing"
        : (
            await AudioEncoder.isConfigSupported({
              codec: "mp4a.40.2",
              sampleRate: 48000,
              numberOfChannels: 2,
              bitrate: 128000,
            })
          ).supported,
  }));
  console.log(browser.version(), support);
});
