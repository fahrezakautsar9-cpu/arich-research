import argparse,json,os,time
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from omegaconf import OmegaConf
from importlib.resources import files
from f5_tts.model import DiT
from f5_tts.infer.utils_infer import load_model,load_vocoder,infer_process
ROOT=Path(__file__).resolve().parents[2]
HOME=ROOT.parents[1]
OUT=HOME/'review-video-linkedin-v27'
MODEL=HOME/'.voice-models/masbro-f5'
REF_TEXT=(OUT/'reference-text.txt').read_text(encoding='utf-8')
EVENTS=[
(.2,3.9,'Portofolio yang bisa kamu masuki.'),
(4.2,7.9,'Perbesar detailnya dengan dua jari.'),
(8.3,13.7,'Tarik lacinya. Dorong pelan untuk menutup.'),
(14.2,18.7,'Pilih berkas untuk membuka studi.'),
(19.2,23.7,'Berkasnya bisa dibawa ke meja.'),
(24.4,28.4,'Dashboard terbuka dari layar monitor.'),
(31.0,36.0,'Buku di meja menyimpan metode penelitian.'),
(40.0,44.3,'Angkat teleponnya, lalu pilih pertanyaan.'),
(48.3,51.8,'Suasananya juga bisa kamu atur.'),
(53.0,55.9,'Cerah perlahan menjadi mendung.'),
(58.0,61.7,'Hujan tipis turun di kaca.'),
(64.5,68.6,'Cahaya membiru, lampunya tetap hangat.'),
(68.4,71.9,'Silakan masuk dan jelajahi kantornya.')]

def main(sample=False,only=None):
 torch.set_num_threads(4)
 config=OmegaConf.load(str(files('f5_tts').joinpath('configs/F5TTS_v1_Base.yaml')))
 print('Loading Indonesian voice model on CUDA',flush=True)
 model=load_model(DiT,config.model.arch,str(MODEL/'masbro-f5-tts.pt'),vocab_file=str(MODEL/'vocab.txt'),device='cuda')
 vocoder=load_vocoder(is_local=True,local_path=str(HOME/'.voice-models/vocos'),device='cuda')
 for i,(at,end,text) in enumerate(EVENTS[:1] if sample else EVENTS):
  if only is not None and i not in only:continue
  path=OUT/f'v1-clone-{i:02}.wav'
  if path.exists():print('Cached',i,flush=True);continue
  torch.manual_seed(4257+i)
  began=time.monotonic()
  with torch.inference_mode():
   wav,sr,spec=infer_process(str(OUT/'reference-original.wav'),REF_TEXT,text,model,vocoder,nfe_step=32,cfg_strength=2.0,speed=1.0,device='cuda')
  sf.write(str(path),wav,sr,subtype='PCM_16')
  print(json.dumps(dict(index=i,text=text,seconds=len(wav)/sr,wallSeconds=round(time.monotonic()-began,2))),flush=True)
  del spec;torch.cuda.empty_cache()
 (OUT/'clone-script.json').write_text(json.dumps(dict(synthetic=True,reference='WhatsApp VN supplied by user',model='dev-rexpro/masbro-f5-tts',license='CC-BY-NC-4.0',events=EVENTS),ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--sample',action='store_true');parser.add_argument('--only',nargs='*',type=int);args=parser.parse_args();main(args.sample,args.only)
