import { expect, it } from "vitest";
import { frameTimestampUs } from "../src/domain/timeline";
it("rounds each absolute frame time without accumulating drift", () => {
  expect(frameTimestampUs(1, 30)).toBe(33333);
  expect(frameTimestampUs(2, 30)).toBe(66667);
  expect(frameTimestampUs(18000, 60)).toBe(300000000);
});
