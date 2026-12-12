import json,re
from pathlib import Path
from difflib import SequenceMatcher
from faster_whisper import WhisperModel
OUT=Path(__file__).resolve().parents[2].parents[1]/'review-video-linkedin-v27'
meta=json.loads((OUT/'clone-script.json').read_text(encoding='utf-8'))
model=WhisperModel('base',device='cpu',compute_type='int8',local_files_only=True)
results=[]
for i,(start,end,text) in enumerate(meta['events']):
 path=OUT/f'v1-clone-{i:02}.wav'
 if not path.exists():continue
 segments,info=model.transcribe(str(path),language='id',beam_size=5,temperature=0,condition_on_previous_text=False)
 segments=list(segments);actual=' '.join(s.text.strip() for s in segments)
 normalize=lambda s:re.sub(r'[^a-z0-9 ]','',s.lower()).split()
 similarity=SequenceMatcher(None,normalize(text),normalize(actual)).ratio()
 result=dict(index=i,expected=text,transcript=actual,tokenSimilarity=round(similarity,3),avgLogprob=round(sum(s.avg_logprob for s in segments)/max(1,len(segments)),3))
 print(json.dumps(result,ensure_ascii=False),flush=True);results.append(result)
(OUT/'voice-asr-check.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
