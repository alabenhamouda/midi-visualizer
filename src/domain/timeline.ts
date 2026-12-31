export function frameTimestampUs(index: number, fps: number) {
  return Math.round((index * 1_000_000) / fps);
}
