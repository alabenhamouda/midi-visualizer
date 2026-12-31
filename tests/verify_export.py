"""Run after the browser test with Python 3, ffprobe and ffmpeg on PATH."""
import json
import subprocess
import sys
from array import array
from pathlib import Path


def verify(path):
    def probe(*args):
        return json.loads(subprocess.check_output(
            ["ffprobe", "-v", "error", "-of", "json", *args, path]
        ))

    def decode(*args):
        return subprocess.check_output(
            ["ffmpeg", "-v", "error", "-i", path, *args, "-"]
        )

    tracks = probe("-show_streams")["streams"]
    video, audio = sorted(tracks, key=lambda track: track["codec_type"], reverse=True)
    assert (video["codec_name"], video["width"], video["height"]) == ("h264", 640, 360)
    assert (audio["codec_name"], audio["sample_rate"], audio["channels"]) == ("aac", "48000", 2)
    for track in tracks:
        assert float(track["start_time"]) == 0
        assert abs(float(track["duration"]) - 2) < 1 / 30

    frames = probe("-select_streams", "v", "-show_frames", "-show_entries", "frame=pts_time")["frames"]
    assert len(frames) == 60
    for i, frame in enumerate(frames):
        assert abs(float(frame["pts_time"]) - i / 30) < 0.00001
    pixels = decode("-vf", "scale=1:1", "-pix_fmt", "gray", "-f", "rawvideo")
    flashes = [i for i, value in enumerate(pixels) if value > 200]
    assert flashes == [15, 45]
    samples = array("f", decode("-ac", "1", "-f", "f32le"))
    if sys.byteorder == "big":
        samples.byteswap()
    for second, flash in enumerate(flashes):
        onset = next(i for i in range(second * 48000, (second + 1) * 48000)
                     if abs(samples[i]) > 0.1)
        error = onset / 48000 - flash / 30
        print(path.name, flash, onset, round(error * 1000, 3), "ms")
        assert abs(error) <= 1 / 30


for name in ("baseline", "trimmed"):
    [file] = Path("test-results").glob(f"*/{name}.mp4")
    verify(file)
