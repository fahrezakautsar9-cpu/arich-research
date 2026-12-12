import json,hashlib
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
ROOT=Path(__file__).resolve().parents[2].parents[1]
OUT=ROOT/'review-video-linkedin-v28'
SR=48000;N=72*SR;rng=np.random.default_rng(28013)
voice,sr=sf.read(OUT/'narration-cloned-72s.wav');assert sr==SR and voice.shape==(N,2)
timing=json.loads((OUT/'narration-cloned-timing.json').read_text(encoding='utf-8'))
# Only synthesized utterances enter this mix. No reference recording is loaded.
source_hash=hashlib.sha256((OUT/'narration-cloned-72s.wav').read_bytes()).hexdigest()
voice_active=np.max(np.abs(voice),axis=1)>.005
voice_rms=float(np.sqrt(np.mean(voice[voice_active]**2)))
voice_gain=min(.115/max(voice_rms,1e-8),.78/max(np.max(np.abs(voice)),1e-8));voice*=voice_gain
music,sr=sf.read(OUT/'music-source-72s.wav');assert sr==SR
if len(music)<N:raise RuntimeError('Music excerpt too short')
music=music[:N]
# Remove low rumble and lightly soften high-frequency competition with speech.
music=sosfilt(butter(2,90,btype='highpass',fs=SR,output='sos'),music,axis=0)
music=sosfilt(butter(2,8500,btype='lowpass',fs=SR,output='sos'),music,axis=0)
music*=.050/max(float(np.sqrt(np.mean(music**2))),1e-8)
# Anticipatory ducking uses phrase windows, so breaths never pump the music.
small_t=np.arange(7201)*.01;target=np.zeros(len(small_t));smooth=np.zeros(len(small_t))
for item in timing:target[(small_t>=max(0,item['start']-.22)) & (small_t<=item['end']+.13)]=1
current=0
for i,value in enumerate(target):
 tau=.075 if value>current else .65
 current+=(value-current)*(1-np.exp(-.01/tau));smooth[i]=current
level=1-.60*np.interp(np.arange(N)/SR,small_t,smooth)
fade_in=np.minimum(1,np.arange(N)/(SR*1.3));fade_out=np.clip((N-np.arange(N))/(SR*2.5),0,1)
music*=((level*fade_in*fade_out)[:,None])
fx=np.zeros((N,2),dtype=np.float64)

def put(start,audio,pan=0):
 first=round(start*SR);length=min(len(audio),N-first)
 if length<=0:return
 gains=np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])
 fx[first:first+length]+=audio[:length,None]*gains

def rustle(start,duration,gain,kind='wood',pan=0):
 count=round(duration*SR);t=np.arange(count)/SR;noise=rng.normal(0,1,count)
 band=(250,1700) if kind=='wood' else (1100,6800)
 audio=sosfilt(butter(2,band,btype='bandpass',fs=SR,output='sos'),noise)
 envelope=np.sin(np.pi*np.minimum(1,t/duration))**1.4
 if kind=='wood':
  audio=audio*.45+np.sin(2*np.pi*(95*t+8*np.sin(2*np.pi*t/duration)))*.15
 else:envelope*=.65+.35*np.sin(2*np.pi*17*t)**2
 audio*=envelope
 audio*=gain/max(np.max(np.abs(audio)),1e-8)
 put(start,audio,pan)

def tap(start,gain,pan=0):
 count=round(.16*SR);t=np.arange(count)/SR
 audio=(np.sin(2*np.pi*210*t)+.35*np.sin(2*np.pi*380*t)+rng.normal(0,.12,count))*np.exp(-t*48)
 audio*=gain/max(np.max(np.abs(audio)),1e-8);put(start,audio,pan)

rustle(8.75,.60,.025,'wood',-.2);rustle(12.20,.52,.024,'wood',-.2);tap(12.69,.015,-.2)
for at,length in [(15.45,.65),(17.35,.60),(19.35,.65),(22.35,.60)]:rustle(at,length,.014,'paper',-.05)
rustle(31.45,.72,.012,'paper',.1);rustle(37.25,.60,.014,'paper',.1);tap(37.87,.012,.1)
rustle(40.60,.35,.010,'wood',.35);tap(45.90,.018,.35)
# Quiet stereo rain stays tied to the glass-rain part of the review.
t=np.arange(N)/SR
rain=rng.normal(0,1,(N,2))
rain=sosfilt(butter(2,[600,4000],btype='bandpass',fs=SR,output='sos'),rain,axis=0)
rain*=.006/max(float(np.sqrt(np.mean(rain**2))),1e-8)
q=lambda x:np.clip(x,0,1)**3*(np.clip(x,0,1)*(np.clip(x,0,1)*6-15)+10)
rain_env=q((t-56)/8)*(1-q((t-64)/8))
rain*=rain_env[:,None];fx+=rain
# A restrained room tail adds space to the foley without blurring narration.
for seconds,gain in [(.043,.16),(.087,.10),(.141,.055)]:
 delay=round(seconds*SR);fx[delay:]+=fx[:-delay,::-1]*gain
fx*=fade_in[:,None]*fade_out[:,None]
mixed=voice+music+fx
peak=float(np.max(np.abs(mixed)))
master_gain=min(1,.93/max(peak,1e-8));mixed*=master_gain
for name,data in [('narration-only.wav',voice*master_gain),('music-ducked.wav',music*master_gain),('foley-ambience.wav',fx*master_gain),('mix-72s.wav',mixed)]:sf.write(OUT/name,data,SR,subtype='PCM_16')
def stamp(t):
 ms=round(t*1000);m,ms=divmod(ms,60000);s,ms=divmod(ms,1000);return f'00:{m:02}:{s:02},{ms:03}'
(OUT/'subtitles.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(item['start'])} --> {stamp(item['end'])}\n{item['text']}" for i,item in enumerate(timing))+'\n',encoding='utf-8')
report=dict(durationSeconds=72,originalRecordingUsed=False,allNarrationSynthetic=True,narrationSourceSHA256=source_hash,voiceGain=voice_gain,masterGain=master_gain,music='Reverie — Scott Buckley, CC BY 4.0',duckReductionDB=round(20*np.log10(.4),2),narrationRMS=float(np.sqrt(np.mean((voice*master_gain)[voice_active]**2))),musicRMSDuringSpeech=float(np.sqrt(np.mean((music*master_gain)[voice_active]**2))),musicRMSInPauses=float(np.sqrt(np.mean((music*master_gain)[~voice_active]**2))),peakBeforeEncoding=float(np.max(np.abs(mixed))))
(OUT/'sound-design-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report),flush=True)
