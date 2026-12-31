import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  canEncodeAudio,
  canEncodeVideo,
} from "mediabunny";

const sampleRate = 48000;
function clicks(offset: number) {
  const length = 2 * sampleRate;
  const recording = new Float32Array(length + offset);
  for (const onset of [24000, 72000]) {
    for (let i = 0; i < 480; i++) {
      recording[offset + onset + i] =
        0.5 * Math.sin((i * Math.PI) / 24) * Math.exp(-i / 120);
    }
  }
  const buffer = new AudioBuffer({ length, sampleRate, numberOfChannels: 2 });
  for (let channel = 0; channel < 2; channel++)
    buffer.copyToChannel(recording.subarray(offset), channel);
  return buffer;
}

let software = false;
async function generate(offset: number) {
  const format = new Mp4OutputFormat();
  const codecs = format.getSupportedCodecs();
  const videoOptions = { width: 640, height: 360, bitrate: 1000000 };
  const audioOptions = { sampleRate, numberOfChannels: 2, bitrate: 128000 };
  if (!codecs.includes("avc") || !codecs.includes("aac"))
    throw Error("MP4 format lacks AVC or AAC.");
  if (!(await canEncodeVideo("avc", videoOptions)))
    throw Error("H.264 encoding unavailable at 640×360.");
  if (!(await canEncodeAudio("aac", audioOptions))) {
    const { registerAacEncoder } = await import("@mediabunny/aac-encoder");
    registerAacEncoder();
    software = true;
    if (!(await canEncodeAudio("aac", audioOptions)))
      throw Error("AAC encoding unavailable.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = videoOptions.width;
  canvas.height = videoOptions.height;
  const ctx = canvas.getContext("2d")!;
  const output = new Output({ format, target: new BufferTarget() });
  const video = new CanvasSource(canvas, {
    codec: "avc",
    bitrate: videoOptions.bitrate,
  });
  const audio = new AudioBufferSource({
    codec: "aac",
    bitrate: audioOptions.bitrate,
  });
  output.addVideoTrack(video, { frameRate: 30 });
  output.addAudioTrack(audio);
  try {
    await output.start();
    await audio.add(clicks(offset));
    audio.close();
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i === 15 || i === 45 ? "white" : "#101116";
      ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = "#ab92ff";
      ctx.fillRect(300, (i % 30) * 12, 40, 12);
      await video.add(i / 30, 1 / 30);
    }
    await output.finalize();
    return new Blob([output.target.buffer!], { type: "video/mp4" });
  } catch (error) {
    await output.cancel();
    throw error;
  }
}

const button = document.querySelector("button")!;
const link = document.querySelector("a")!;
const status = document.querySelector("output")!;
const preview = document.querySelector("video")!;
const delay = document.querySelector("input")!;
button.onclick = async () => {
  button.disabled = delay.disabled = true;
  status.textContent = "Encoding…";
  if (link.href) URL.revokeObjectURL(link.href);
  link.hidden = true;
  preview.removeAttribute("src");
  preview.load();
  try {
    const blob = await generate(delay.checked ? 24000 : 0);
    link.download = delay.checked ? "trimmed.mp4" : "baseline.mp4";
    preview.src = link.href = URL.createObjectURL(blob);
    link.hidden = false;
    status.textContent =
      "Ready · " + (software ? "Software" : "Native") + " AAC";
  } catch (error) {
    status.textContent = "Export failed. " + String(error);
  } finally {
    button.disabled = delay.disabled = false;
  }
};
