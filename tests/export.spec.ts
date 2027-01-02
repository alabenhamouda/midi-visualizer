import { test, expect } from "@playwright/test";
test("generate baseline and trimmed MP4", async ({ page }, info) => {
  await page.goto("/spike.html");
  const status = page.getByRole("status");
  for (const name of ["baseline", "trimmed"]) {
    if (name === "trimmed") await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Generate MP4" }).click();
    await expect(status).toHaveText(/Ready|failed/, { timeout: 15000 });
    console.log(await status.innerText());
    if (
      (await status.innerText()) ===
      "Export failed. Error: H.264 encoding unavailable at 640×360."
    ) {
      test.skip(true, "No AVC encoder");
    }
    await expect(status).toHaveText(/Ready/);
    const download = page.waitForEvent("download");
    await page.getByRole("link").click();
    await (await download).saveAs(info.outputPath(name + ".mp4"));
  }
});

test("missing AVC hides download and allows retry", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "VideoEncoder", { value: undefined });
  });
  await page.goto("/spike.html");
  const button = page.getByRole("button", { name: "Generate MP4" });
  await button.click();
  await expect(page.getByRole("status")).toContainText(
    "H.264 encoding unavailable",
  );
  await expect(page.locator("a")).toBeHidden();
  await expect(button).toBeEnabled();
});
