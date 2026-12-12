export function createDrawerGrab({button,canGrab,getTrack,onGrab,onProgress,onRelease,onCancel,onKeyboardClose,reducedMotion=()=>false}) {
  let lastTap,press,held=false,track,progress=1,displayed=1,frame,lastFrame,velocity=0,lastMove;
  function follow(now){
    const elapsed=Math.min(50,Math.max(0,now-lastFrame));lastFrame=now;
    const target=.035+.965*progress;
    displayed+=(target-displayed)*(1-Math.exp(-elapsed/(press?.touch?24:42)));
    if(Math.abs(target-displayed)<.0003)displayed=target;
    onProgress(displayed);
    button.dataset.dragProgress=String(displayed);
    if(held && displayed!==target)frame=requestAnimationFrame(follow);
    else frame=undefined;
  }
  function move(){
    if(reducedMotion()){displayed=.035+.965*progress;onProgress(displayed);return;}
    if(frame===undefined){lastFrame=performance.now();frame=requestAnimationFrame(follow);}
  }
  function reset(){
    const captured=press?.id;
    cancelAnimationFrame(frame);frame=undefined;
    press=undefined;lastTap=undefined;held=false;track=undefined;progress=1;
    velocity=0;lastMove=undefined;displayed=1;button.dataset.grab='idle';
    button.setAttribute('aria-pressed','false');
    if(captured!==undefined && button.hasPointerCapture(captured))button.releasePointerCapture(captured);
  }
  function cancel(){
    if(!held && !press)return;
    const wasHeld=held;reset();if(wasHeld)onCancel();
  }
  button.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch' && !event.isPrimary)return;
    if(event.button!==0 || (!held && !canGrab()))return;
    event.preventDefault();event.stopPropagation();
    const now=performance.now();
    const double=lastTap && now-lastTap.time<420 &&
      Math.hypot(event.clientX-lastTap.x,event.clientY-lastTap.y)<28;
    if(!held && (double || event.pointerType==='touch')){
      track=getTrack();
      button.dataset.dragTrack=JSON.stringify(track);
      if(!track || onGrab()===false){reset();return;}
      held=true;button.dataset.grab='armed';button.setAttribute('aria-pressed','true');
    }
    press={id:event.pointerId,x:event.clientX,y:event.clientY,progress,moved:false,touch:event.pointerType==='touch'};
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove',event=>{
    if(!press || event.pointerId!==press.id)return;
    const dx=event.clientX-press.x,dy=event.clientY-press.y;
    if(Math.hypot(dx,dy)>7)press.moved=true;
    if(!held || !press.moved)return;
    button.dataset.grab='dragging';
    const now=performance.now(),previous=progress;
    const x=track.closed.x-track.open.x,y=track.closed.y-track.open.y;
    progress=Math.max(0,Math.min(1,press.progress-(dx*x+dy*y)/Math.max(1600,x*x+y*y)));
    if(lastMove){const dt=Math.max(8,now-lastMove);velocity+=(Math.max(-.006,Math.min(.006,(progress-previous)/dt))-velocity)*(1-Math.exp(-dt/40));}
    lastMove=now;move();
  });
  button.addEventListener('pointerup',event=>{
    if(!press || press.id!==event.pointerId)return;
    event.preventDefault();event.stopPropagation();
    const moved=press.moved,touch=press.touch;press=undefined;
    if(button.hasPointerCapture(event.pointerId))button.releasePointerCapture(event.pointerId);
    if(held && moved){
      // Predict intent from recent finger motion; scene animation starts at its displayed pose.
      const momentum=touch && lastMove && performance.now()-lastMove<90?Math.min(0,velocity)*85:0;
      const result=Math.max(0,Math.min(1,progress+momentum));reset();onRelease(result);
    } else if(held && touch){
      reset();onCancel();
    } else if(held){
      button.dataset.grab='armed';
    } else {
      lastTap={time:performance.now(),x:event.clientX,y:event.clientY};
      button.dataset.grab='hint';
    }
  });
  button.addEventListener('click',event=>{
    event.preventDefault();event.stopPropagation();
    if(event.detail===0 && canGrab()){reset();onKeyboardClose();}
  });
  button.addEventListener('dblclick',event=>{event.preventDefault();event.stopPropagation();});
  button.addEventListener('pointercancel',cancel);
  button.addEventListener('lostpointercapture',()=>{if(press)cancel();});
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  reset();
  return {reset,cancel,get held(){return held;}};
}
