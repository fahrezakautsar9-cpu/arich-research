import json,wave
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
OUT=Path(__file__).resolve().parents[2].parents[1]/'review-video-linkedin-v27'
meta=json.loads((OUT/'clone-script.json').read_text(encoding='utf-8'))
mix=np.zeros((72*48000,2),dtype=np.float64);subtitles=[];timing=[]
def stamp(t):
 ms=round(t*1000);m,ms=divmod(ms,60000);s,ms=divmod(ms,1000);return f'00:{m:02}:{s:02},{ms:03}'
for i,(start,limit,text) in enumerate(meta['events']):
 clip,sr=sf.read(OUT/f'v1-clone-{i:02}.wav')
 if clip.ndim>1:clip=clip.mean(axis=1)
 assert sr==24000
 clip=resample_poly(clip,2,1)
 duration=len(clip)/48000
 next_start=meta['events'][i+1][0] if i+1<len(meta['events']) else 72
 assert start+duration<next_start-.05,(i,duration,next_start-start)
 fade=min(480,len(clip)//2);clip[:fade]*=np.linspace(0,1,fade);clip[-fade:]*=np.linspace(1,0,fade)
 first=round(start*48000);mix[first:first+len(clip)]+=np.repeat(clip[:,None],2,axis=1)
 subtitles.append(f'{i+1}\n{stamp(start)} --> {stamp(start+duration)}\n{text}')
 timing.append(dict(start=start,end=start+duration,text=text))
with wave.open(str(OUT/'narration-cloned-72s.wav'),'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(48000);w.writeframes((np.clip(mix,-.999,.999)*32767).astype('<i2').tobytes())
# Keep the user's real performance for the opening; synthesize only the continuation.
mix[:round(14.1*48000)]=0
original,sr=sf.read(OUT/'reference-original.wav');assert sr==24000
original=resample_poly(original,2,1);fade=240
original[:fade]*=np.linspace(0,1,fade);original[-fade:]*=np.linspace(1,0,fade)
first=round(.08*48000);mix[first:first+len(original)]+=np.repeat(original[:,None],2,axis=1)
spoken_original=[(.08,7.10,'Aku bikin kantor riset ini supaya orang bisa menjelajahi hasil penelitianku.'),(7.15,11.90,'Cukup buka lacinya, pilih berkasnya, lalu baca.')]
subtitles=[f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{text}' for i,(start,end,text) in enumerate(spoken_original)]
for i,item in enumerate(timing[3:],start=3):subtitles.append(f"{i}\n{stamp(item['start'])} --> {stamp(item['end'])}\n{item['text']}")
with wave.open(str(OUT/'narration-72s.wav'),'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(48000);w.writeframes((np.clip(mix,-.999,.999)*32767).astype('<i2').tobytes())
(OUT/'subtitles.srt').write_text('\n\n'.join(subtitles)+'\n',encoding='utf-8')
(OUT/'narration-cloned-timing.json').write_text(json.dumps(timing,ensure_ascii=False,indent=2),encoding='utf-8')
actual=[dict(start=start,end=end,text=text,source='original-vn') for start,end,text in spoken_original]+[{**item,'source':'synthetic-continuation'} for item in timing[3:]]
(OUT/'narration-timing.json').write_text(json.dumps(actual,ensure_ascii=False,indent=2),encoding='utf-8')
print('72-second narration aligned without changing speech rate')
