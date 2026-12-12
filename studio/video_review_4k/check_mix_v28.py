import json,re
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
from scipy.io import wavfile
ROOT=Path(__file__).resolve().parents[2].parents[1]
OUT=ROOT/'review-video-linkedin-v28'
sr,audio=wavfile.read(OUT/'mix-72s.wav')
recognizer=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=2,local_files_only=True)
results=[]
for start,end,expected in [(14.0,18.5,'pilih berkas untuk membuka studi'),(52.8,56.6,'cerah perlahan menjadi mendung')]:
 path=OUT/f'qa-mix-{start:g}.wav';wavfile.write(path,sr,audio[round(start*sr):round(end*sr)])
 segments,_=recognizer.transcribe(str(path),language='id',beam_size=3,temperature=0,condition_on_previous_text=False)
 transcript=' '.join(s.text.strip() for s in segments)
 normalized=re.sub('[^a-z ]','',transcript.lower())
 assert all(word in normalized for word in expected.split()),(expected,transcript)
 result=dict(start=start,end=end,expected=expected,transcript=transcript);results.append(result);print(json.dumps(result),flush=True)
(OUT/'qa-mix-speech.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
