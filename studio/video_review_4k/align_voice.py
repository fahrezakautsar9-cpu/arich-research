"""Align a single neural narration take to the actual sixty-second office edit."""
import json
import subprocess
from pathlib import Path
import imageio_ffmpeg

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT.parents[1]/'review-video-4k'
FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
source=json.loads((OUT/'voice-timing.json').read_text(encoding='utf-8'))
words=source['words']
events=[
    (0,7,.20,'Bayangin buka portofolio, lalu benar-benar masuk ke kantornya.'),
    (8,13,5.15,'Di sini, tiap lemari menyimpan kategori.'),
    (14,19,8.25,'Klik mapnya, ambil berkasnya, lalu baca.'),
    (20,24,12.25,'Lacinya bisa dipegang dan didorong.'),
    (25,29,16.0,'Saat ditutup, geraknya mengerem pelan.'),
    (30,33,21.15,'Mau lanjut di meja?'),
    (34,41,23.5,'Taruh berkasnya, lalu kembalikan ke slot yang sama.'),
    (42,44,29.6,'Monitor membuka dashboard.'),
    (45,50,35.4,'Buku membuka metode dan lembar transparansi.'),
    (51,54,42.2,'Ada juga meja redaksi.'),
    (55,61,45.3,'Dan telepon untuk memilih pertanyaan tentang riset.')
]

def stamp(seconds):
    ms=round(seconds*1000);hours,ms=divmod(ms,3600000);minutes,ms=divmod(ms,60000);secs,ms=divmod(ms,1000)
    return f'{hours:02}:{minutes:02}:{secs:02},{ms:03}'

branches=''.join(f'[s{i}]' for i in range(len(events)))
filters=[f'[0:a]asplit={len(events)}'+branches]
mix=[];captions=[];timings=[]
for index,(first,last,at,text) in enumerate(events):
    start=max(0,words[first]['start']-.045)
    end=words[last]['end']+.12
    duration=end-start
    filters.append(f'[s{index}]atrim=start={start}:end={end},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.012,afade=t=out:st={duration-.025}:d=0.025,adelay={round(at*1000)}:all=1[a{index}]')
    mix.append(f'[a{index}]')
    captions.append((at,at+duration,text))
    timings.append(dict(start=at,end=at+duration,text=text))
filters.append('[1:a]atrim=start=0.04:end=6.98,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.012,afade=t=out:st=6.87:d=0.03,adelay=53030:all=1[night]')
mix.append('[night]')
captions.extend([
    (53.1,55.95,'Cahaya mengikuti waktu, dari siang ke malam.'),
    (56.45,57.95,'Ini The Arich Research.'),
    (58.6,59.9,'Jelajahi sendiri.')
])
filters.append(''.join(mix)+f'amix=inputs={len(mix)}:normalize=0,apad,atrim=duration=60[voice]')
result=subprocess.run([FFMPEG,'-y','-i',str(OUT/'voice-final.wav'),'-i',str(OUT/'voice-night.mp3'),
    '-filter_complex',';'.join(filters),'-map','[voice]','-ar','48000','-ac','2','-c:a','pcm_s16le',str(OUT/'voice-final60.wav')],
    capture_output=True,text=True,encoding='utf-8',errors='replace')
if result.returncode:raise RuntimeError(result.stderr[-2000:])
(OUT/'voice-aligned.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{text}' for i,(start,end,text) in enumerate(captions))+'\n',encoding='utf-8')
(OUT/'voice-aligned-timing.json').write_text(json.dumps(dict(provider=source['provider'],voice=source['voice'],durationSeconds=60,events=timings),ensure_ascii=False,indent=2),encoding='utf-8')
print('Aligned narration and subtitles exported',flush=True)
