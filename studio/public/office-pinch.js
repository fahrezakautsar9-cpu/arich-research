export function createOfficePinch({office,canPinch,onBegin,onScale,onCancelSingle,reducedMotion=()=>false}) {
  const fingers=new Map();
  let locked=false,pinching=false,startDistance=1,target=1,displayed=1,frame,time,blockUntil=0;
  function stop(){cancelAnimationFrame(frame);frame=undefined;}
  function follow(now){
    frame=undefined;
    if(document.hidden || !canPinch()){stop();return;}
    const dt=Math.max(1,Math.min(50,now-time));time=now;
    displayed+=(target-displayed)*(reducedMotion()?1:1-Math.exp(-dt/38));
    if(Math.abs(target-displayed)<.0004)displayed=target;
    onScale(displayed);
    if(displayed!==target)frame=requestAnimationFrame(follow);
  }
  function schedule(){if(frame===undefined){time=performance.now();frame=requestAnimationFrame(follow);}}
  const suppress=e=>{e.preventDefault();e.stopImmediatePropagation();};
  office.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch')return;
    if(!fingers.size){blockUntil=0;stop();}
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(locked){suppress(event);return;}
    if(fingers.size!==2 || !canPinch())return;
    stop();onCancelSingle();locked=pinching=true;office.dataset.pinching='true';
    const [a,b]=[...fingers.values()];startDistance=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y));
    target=displayed=1;onBegin((a.x+b.x)/2,(a.y+b.y)/2);
    for(const id of fingers.keys())office.setPointerCapture(id);
    suppress(event);
  },{capture:true,passive:false});
  office.addEventListener('pointermove',event=>{
    if(!fingers.has(event.pointerId))return;
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(!locked)return;
    suppress(event);
    if(!pinching || fingers.size!==2)return;
    const [a,b]=[...fingers.values()];
    target=Math.max(.35,Math.min(3,Math.hypot(a.x-b.x,a.y-b.y)/startDistance));schedule();
  },{capture:true,passive:false});
  function end(event){
    fingers.delete(event.pointerId);
    if(!locked)return;
    suppress(event);pinching=false;blockUntil=performance.now()+500;
    if(office.hasPointerCapture(event.pointerId))office.releasePointerCapture(event.pointerId);
    if(!fingers.size){locked=false;delete office.dataset.pinching;}
  }
  for(const type of ['pointerup','pointercancel'])office.addEventListener(type,end,{capture:true,passive:false});
  function cancel(){stop();fingers.clear();locked=pinching=false;delete office.dataset.pinching;}
  window.addEventListener('blur',cancel);window.addEventListener('resize',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  office.addEventListener('click',event=>{if(locked || performance.now()<blockUntil)suppress(event);},true);
}
