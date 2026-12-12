"""Decode the complete export and save technical evidence and review frames."""
import json
import re
import subprocess
from pathlib import Path
import imageio_ffmpeg
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT.parents[1] / 'review-video-linkedin-v27'
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
video = OUT / 'The-Arich-LinkedIn-Suara-Pribadi-72s-4K.mp4'
result = subprocess.run([FFMPEG, '-hide_banner', '-i', str(video), '-vf', 'blackdetect=d=0.25:pix_th=0.02', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace')
log = result.stderr
(OUT / 'master-verify.log').write_text(log, encoding='utf-8')
assert result.returncode == 0, log[-2000:]
assert '3840x2160' in log, log[:2000]
assert 'Duration: 00:01:12.00' in log, log[:2000]
assert '30 fps' in log, log[:2000]
assert re.search('frame=\\s*2160\\b', log), log[-2000:]
assert 'Audio: aac' in log and '48000 Hz, stereo' in log, log[:2000]
assert 'black_start:' not in log, log[-2000:]
peak = re.search('max_volume: ([\\-\\d.]+) dB', log)
assert peak and -12 < float(peak[1]) < 0, log[-2000:]
frames = [2,6,11,16,22,26,33.5,42.5,54,61,69]
contact = Image.new('RGB', (1440, 1136), '#1b1b1b')
ink = ImageDraw.Draw(contact)
for i, at in enumerate(frames):
    path = OUT / f'master-frame-{at:g}.jpg'
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-ss', str(at), '-i', str(video), '-frames:v', '1', '-q:v', '2', str(path)], check=True)
    with Image.open(path) as image:
        assert image.size == (3840, 2160)
        preview = image.copy()
        preview.thumbnail((480, 270))
        x = i % 3 * 480
        y = i // 3 * 284
        contact.paste(preview, (x, y + 14))
        ink.text((x + 8, y), f'{at:g}s', fill='white')
subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-ss', '2', '-i', str(video), '-frames:v', '1', str(OUT / 'The-Arich-LinkedIn-Suara-Pribadi-Cover-4K.png')], check=True)
contact.save(OUT / 'master-contact.jpg', quality=94)
evidence = dict(file=video.name, width=3840, height=2160, durationSeconds=72, fps=30, decodedFrames=2160, audio='AAC stereo 48000 Hz', maxVolumeDB=float(peak[1]), fullDecodeExitCode=result.returncode, blackSegments=[], bytes=video.stat().st_size)
(OUT / 'master-verification.json').write_text(json.dumps(evidence, indent=2), encoding='utf-8')
print(json.dumps(evidence), flush=True)
