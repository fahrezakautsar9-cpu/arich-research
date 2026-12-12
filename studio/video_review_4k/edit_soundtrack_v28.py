"""Assemble a concise native 4K office reel with a provided voice track."""
import argparse
import json
import re
import subprocess
from pathlib import Path
import imageio_ffmpeg
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT.parents[1] / 'review-video-linkedin-v28'
SEQUENCE_SOURCE = ROOT.parents[1] / 'review-video-linkedin-v26'
SOURCE = ROOT.parents[1] / 'review-video-linkedin-v25'
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
TIMELINE = [('hero',4,'Portofolio yang bisa kamu masuki.'),('pinch',4,'Perbesar dengan dua jari.'),('drawer',6,'Tarik. Dorong. Lepaskan.'),('file',5,'Ambil map. Buka studi.'),('desk',5,'Bawa berkas ke meja.'),('desk-sequence',24,'Dashboard dari dalam layar.'),('weather',24,'Cahaya yang ikut berubah.')]

def stamp(seconds):
    cs = round(seconds * 100)
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f'{h}:{m:02}:{s:02}.{cs:02}'

def seconds(value):
    h, m, s = value.replace(',', '.').split(':')
    return int(h) * 3600 + int(m) * 60 + float(s)

def make_ass(subtitles=None):
    lines = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 3840', 'PlayResY: 2160', 'WrapStyle: 0', '[V4+ Styles]', 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding', 'Style: Feature,Georgia,96,&H00E8F0F7,&H00E8F0F7,&H00231B10,&H00000000,0,0,0,0,100,100,0,0,1,3,1,1,120,120,230,1', 'Style: Brand,Arial,38,&H00CDD8E5,&H00CDD8E5,&H00231B10,&H00000000,0,0,0,0,100,100,3,0,1,2,1,1,124,120,350,1', 'Style: Caption,Arial,56,&H00EEF2F5,&H00EEF2F5,&H00201D17,&H00000000,0,0,0,0,100,100,0,0,1,3,1,2,180,180,112,1', 'Style: Note,Arial,28,&H00DCE3E7,&H00DCE3E7,&H66231B10,&H00000000,0,0,0,0,100,100,0,0,1,1,1,3,120,120,180,1', 'Style: Link,Arial,40,&H00DEE7EF,&H00DEE7EF,&H66231B10,&H00000000,0,0,0,0,100,100,0,0,1,1,1,1,124,120,380,1', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    position = 0
    for key, length, label in TIMELINE:
        start = position + 0.35
        end = position + length - 0.25
        if key == 'weather':
            end = position + 7.6
        if key == 'desk-sequence':end=position+5.4
        lines.append('Dialogue: 0,' + stamp(start) + ',' + stamp(end) + ',Feature,,0,0,0,,{\\fad(250,180)}' + label)
        if key in ['hero', 'weather']:
            lines.append('Dialogue: 0,' + stamp(start) + ',' + stamp(end) + ',Brand,,0,0,0,,{\\fad(250,180)}THE ARICH RESEARCH')
        if key == 'desk-sequence':
            for at,end_at,title in [(30.7,36.3,'Buku metode di meja.'),(39.7,44.3,'Telepon untuk memilih pertanyaan.')]:
                lines.append('Dialogue: 0,'+stamp(at)+','+stamp(end_at)+',Feature,,0,0,0,,{\\fad(250,180)}'+title)
        if key == 'weather':
            lines.append('Dialogue: 0,' + stamp(68) + ',' + stamp(71.8) + ',Link,,0,0,0,,{\\fad(250,180)}fahrezakautsar9-cpu.github.io/arich-research')
            for at, end_at, title in [(56,63.7,'Hujan tipis di kaca.'),(64,68.7,'Blue hour. Lampu tetap hangat.'),(69,71.7,'Masuk dan jelajahi.')]:
                lines.append('Dialogue: 0,' + stamp(at) + ',' + stamp(end_at) + ',Feature,,0,0,0,,{\\fad(220,180)}' + title)
            lines.append('Dialogue: 0,0:00:48.00,0:01:12.00,Note,,0,0,0,,Demo suasana · Narasi sintetis')
        position += length
    lines.append('Dialogue: 0,0:01:05.00,0:01:12.00,Note,,0,0,220,,Reverie — Scott Buckley · CC BY 4.0')
    if subtitles:
        for block in Path(subtitles).read_text(encoding='utf-8-sig').strip().split('\n\n'):
            rows = block.splitlines()
            timing = next((line for line in rows if '-->' in line), None)
            if not timing:
                continue
            start, end = [seconds(x.strip()) for x in timing.split('-->')]
            if start<4:continue
            index = rows.index(timing)
            text = ' '.join(rows[index + 1:]).replace('{', '').replace('}', '')
            lines.append('Dialogue: 1,' + stamp(start) + ',' + stamp(min(end, 72)) + ',Caption,,0,0,0,,' + text)
    path = OUT / 'office-reel.ass'
    path.write_text('\n'.join(lines), encoding='utf-8')
    return path

def edit(voice=None, subtitles=None):
    command = [FFMPEG, '-y', '-filter_complex_threads', '1']
    for key, _, _ in TIMELINE:
        path = (SEQUENCE_SOURCE if key=='desk-sequence' else SOURCE) / (key + '-4k.mp4')
        if not path.exists():
            raise FileNotFoundError(path)
        command += ['-threads', '1', '-i', str(path)]
    if voice:
        command += ['-i', str(voice)]
    filters = []
    for i, (key, length, _) in enumerate(TIMELINE):
        start = 2 if key == 'book' else 0
        filters.append(f'[{i}:v]trim=start={start}:duration={length},setpts=PTS-STARTPTS[v{i}]')
    source = ''.join((f'[v{i}]' for i in range(len(TIMELINE))))
    ass = make_ass(subtitles).as_posix().replace(':', '\\:')
    filters.append(source + f"concat=n={len(TIMELINE)}:v=1:a=0,fps=30,subtitles=filename='{ass}',format=yuv420p[video]")
    if voice:
        filters.append(f'[{len(TIMELINE)}:a]apad,loudnorm=I=-16:TP=-1.5:LRA=8,afade=t=out:st=71.9:d=0.1[audio]')
    command += ['-filter_complex', ';'.join(filters), '-map', '[video]']
    if voice:
        command += ['-map', '[audio]', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k']
    command += ['-t', '72', '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-maxrate', '28M', '-bufsize', '56M', '-movflags', '+faststart', str(OUT / ('The-Arich-LinkedIn-72s-4K-Musik.mp4' if voice else 'The-Arich-LinkedIn-Transisi-72s-4K.mp4'))]
    with (OUT / 'final-edit.log').open('wb') as log:
        result = subprocess.run(command, stdout=subprocess.DEVNULL, stderr=log)
    if result.returncode:
        raise RuntimeError((OUT / 'final-edit.log').read_text(encoding='utf-8', errors='replace')[-2000:])
    metadata = []
    position = 0
    for key, length, label in TIMELINE:
        metadata.append(dict(key=key, start=position, duration=length, label=label))
        position += length
    (OUT / 'timeline.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding='utf-8')
    print('4K reel exported', 72, 'seconds', flush=True)
if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--voice')
    parser.add_argument('--subtitles')
    args = parser.parse_args()
    edit(args.voice, args.subtitles)
