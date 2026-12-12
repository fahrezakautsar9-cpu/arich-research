"""Deterministic native 4K footage from the actual research-office interface."""
import argparse
import json
import subprocess
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import imageio_ffmpeg
from PIL import Image
from io import BytesIO
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT.parents[1]/'review-video-4k'
OUT.mkdir(exist_ok=True)
FPS=30
WIDTH,HEIGHT=3840,2160
CSS_WIDTH,CSS_HEIGHT=1920,1080
SHOTS=[('hero',6),('drawer',9),('file',7),('desk',8),('book',7),('monitor',7),('phone',8),('night',8),('editorial',3)]
FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
IDLE="document.querySelector('#office').getAttribute('aria-busy')!=='true'"


def click(page,selector):
    box=page.locator(selector).first.bounding_box()
    if not box:raise RuntimeError('Target unavailable '+selector)
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)


def advance(page,milliseconds):
    page.clock.run_for(milliseconds)
    page.evaluate("""dt=>{
      for(const animation of document.getAnimations()){
        if(animation.playState==='finished' || animation.playState==='idle')continue;
        let at=window.videoAnimations.get(animation);
        if(at===undefined){at=0;animation.pause();}
        const end=animation.effect.getComputedTiming().endTime;
        at+=dt;window.videoAnimations.set(animation,at);
        if(Number.isFinite(end) && at>=end)animation.finish();else animation.currentTime=at;
      }
    }""",milliseconds)


def settle(page,condition=IDLE,maximum=5000):
    for _ in range(maximum//50):
        if page.evaluate(condition):return
        advance(page,50)
        page.wait_for_timeout(8)
    raise RuntimeError('Preparation did not settle '+condition)


def prepare(page,key):
    page.evaluate("""()=>{
      window.videoAnimations=new WeakMap();
      const cursor=document.createElement('div');cursor.id='video-pointer';
      cursor.style.cssText='position:fixed;left:0;top:0;width:18px;height:18px;border:2px solid #fff4dc;border-radius:50%;box-shadow:0 1px 5px #0005;z-index:99999;pointer-events:none;display:none;transform:translate(-50%,-50%)';
      document.body.append(cursor);
      document.addEventListener('pointermove',e=>{cursor.style.display='block';cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';});
      document.addEventListener('pointerdown',()=>{cursor.style.background='#fff4dc99';});
      document.addEventListener('pointerup',()=>{cursor.style.background='transparent';});
    }""")
    if key=='phone':
        page.locator('.phone-target').focus()
    elif key=='desk':
        click(page,'[data-project-drawer="salifort-motors"]');settle(page)
        click(page,'[data-project-file="body-performance"]')
        settle(page,"!document.querySelector('#reader').hidden && "+IDLE,8000)
    elif key=='editorial':
        click(page,'.room-menu > summary')
        click(page,'.menu-content [data-editorial-open]')
        settle(page,"document.querySelector('.editorial-desk')?.dataset.phase==='open' && "+IDLE,8000)
    page.mouse.move(40,CSS_HEIGHT-40)
    page.evaluate("document.querySelector('#video-pointer').style.display='none'")


def actions(page,key,frame,state):
    if key=='hero':
        if frame==0:page.evaluate("document.querySelector('#video-pointer').style.display='none'")
    elif key=='drawer':
        if frame==0:click(page,'[data-project-drawer="salifort-motors"]')
        if frame==60:
            box=page.locator('#close-drawer').bounding_box()
            x,y=box['x']+box['width']/2,box['y']+box['height']/2
            page.mouse.click(x,y);page.mouse.click(x,y)
            track=json.loads(page.locator('#close-drawer').get_attribute('data-drag-track'))
            dx=track['closed']['x']-track['open']['x'];dy=track['closed']['y']-track['open']['y']
            factor=max(1.12,55/max(1,(dx*dx+dy*dy)**.5))
            state.update(x=x,y=y,dx=dx*factor,dy=dy*factor)
        if frame==66:page.mouse.move(state['x'],state['y']);page.mouse.down()
        if 67<=frame<=125:
            t=(frame-66)/59
            page.mouse.move(state['x']+state['dx']*t,state['y']+state['dy']*t)
        if frame==126:page.mouse.up()
    elif key=='file':
        if frame==0:click(page,'[data-project-drawer="karhutla-pulse"]')
        if frame==42:click(page,'[data-project-file="karhutla-pulse"]')
        if frame==126:click(page,'#reader [data-office-back]')
    elif key=='desk':
        if frame==0:click(page,'[data-park-file]')
        if frame==125:click(page,'[data-desk-return]')
    elif key=='book':
        if frame==0:click(page,'[data-object="methods"]')
        if frame==102:click(page,'.room-object-dialog [data-projector-open]')
        if frame==165:click(page,'[data-transparency-align]')
    elif key=='monitor':
        if frame==0:click(page,'[data-object="monitor"]')
        if frame==145:click(page,'.room-object-dialog .ro-close')
    elif key=='phone':
        if frame==0:page.keyboard.press('Enter')
        if frame==93:click(page,'[data-phone-study="karhutla-pulse"]')
        if frame==132:click(page,'[data-phone-study="body-performance"]')
        if frame==172:click(page,'[data-phone-close]')
    elif key=='night':
        page.evaluate("document.querySelector('#video-pointer').style.display='none'")
    elif key=='editorial':
        if frame==0:click(page,'.editorial-corner')
        if frame==20:click(page,'[data-editorial-revise]')


def capture(version,only=None):
    output=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader','--hide-scrollbars','--disable-background-timer-throttling'])
        for key,seconds in SHOTS:
            if only and key not in only:continue
            context=browser.new_context(viewport={'width':CSS_WIDTH,'height':CSS_HEIGHT},device_scale_factor=2,timezone_id='Asia/Jakarta')
            page=context.new_page();errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            now=datetime(2026,12,12,20 if key=='night' else 12,tzinfo=timezone(timedelta(hours=7)))
            page.clock.install(time=now)
            page.goto(f'http://127.0.0.1:8771/?v={version}',wait_until='networkidle')
            page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden",timeout=90000)
            if key=='night':page.wait_for_function("document.querySelector('#scene').dataset.nightMixApplied==='1'",timeout=90000)
            page.wait_for_timeout(1300)
            page.clock.pause_at(now+timedelta(seconds=60))
            prepare(page,key)
            encoder=subprocess.Popen([FFMPEG,'-y','-f','image2pipe','-vcodec','mjpeg','-framerate',str(FPS),'-i','pipe:0',
                '-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','14','-profile:v','high','-pix_fmt','yuv420p','-r',str(FPS),
                '-movflags','+faststart',str(OUT/(key+'-4k.mp4'))],stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=(OUT/(key+'-encode.log')).open('wb'))
            state={};started=time.monotonic();frame_count=seconds*FPS
            try:
                for frame in range(frame_count):
                    actions(page,key,frame,state)
                    step=round((frame+1)*1000/FPS)-round(frame*1000/FPS)
                    advance(page,step)
                    data=page.screenshot(type='jpeg',quality=95,scale='device',animations='allow')
                    if frame in [0,frame_count//2,frame_count-1]:
                        image=Image.open(BytesIO(data));assert image.size==(WIDTH,HEIGHT),image.size
                        (OUT/f'{key}-frame-{frame}.jpg').write_bytes(data)
                    encoder.stdin.write(data)
                    if frame%90==0:print(key,frame,'/',frame_count,round(time.monotonic()-started,1),flush=True)
            finally:
                encoder.stdin.close();code=encoder.wait()
                page.close();context.close()
            assert code==0,(key,code)
            assert not errors,(key,errors)
            item=dict(key=key,duration=seconds,frames=frame_count,width=WIDTH,height=HEIGHT,captureQuality=95,
                      encodedCRF=14,wallSeconds=round(time.monotonic()-started,2),errors=errors)
            output.append(item)
            (OUT/(key+'-capture.json')).write_text(json.dumps(item,indent=2))
            print('COMPLETED',json.dumps(item),flush=True)
        browser.close()
    return output


if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--version',default='21');parser.add_argument('--only',nargs='*');args=parser.parse_args()
    capture(args.version,args.only)
