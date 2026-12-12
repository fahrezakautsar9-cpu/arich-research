// Touch gestures share the same drawer and object actions as keyboard and mouse.
export function createOfficeTouch({viewport,office,canExplore,onDrawer,onPan,onDrawerPreview,reducedMotion=()=>false}) {
  let press,blockClickUntil=0,frame,pan;
  const clamp=(value,limit)=>Math.max(-limit,Math.min(limit,value));
  function stop(){cancelAnimationFrame(frame);frame=undefined;pan=undefined;}
  function sample(now){
    frame=undefined;
    if(!pan || !canExplore() || document.hidden){stop();return;}
    const dt=Math.min(40,Math.max(1,now-pan.time));pan.time=now;
    if(pan.released){
      const decay=Math.exp(-dt/170);
      pan.x+=pan.vx*170*(1-decay);pan.y+=pan.vy*170*(1-decay);
      pan.vx*=decay;pan.vy*=decay;
    }
    const follow=reducedMotion()?1:1-Math.exp(-dt/24);
    pan.dx+=(pan.x-pan.dx)*follow;pan.dy+=(pan.y-pan.dy)*follow;
    if(pan.drawer)onDrawerPreview?.(pan.drawer,Math.min(.72,Math.max(0,pan.dy/130)));
    else if(office.scrollWidth>office.clientWidth+1){
      const target=Math.max(0,Math.min(office.scrollWidth-office.clientWidth,pan.left-pan.dx));
      office.scrollLeft=target;
      if(pan.released && (target===0 || target===office.scrollWidth-office.clientWidth)){stop();return;}
    } else {onPan?.(pan.dx,pan.dy,pan.first);pan.first=false;}
    if(pan.released && Math.hypot(pan.vx,pan.vy)<.015 && Math.hypot(pan.x-pan.dx,pan.y-pan.dy)<.2){stop();return;}
    frame=requestAnimationFrame(sample);
  }
  function schedule(){if(frame===undefined)frame=requestAnimationFrame(sample);}
  window.addEventListener('blur',stop);
  window.addEventListener('resize',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  const end=event=>{
    if(!press || event.pointerId!==press.id)return;
    const current=press;press=undefined;
    if(pan){
      if(current.mode==='pan' && event.type==='pointerup' && !reducedMotion()){
        if(performance.now()-pan.last>90)pan.vx=pan.vy=0;
        pan.released=true;schedule();
      } else stop();
    }
    if(!current.moved && event.type==='pointerup' && current.control){
      event.preventDefault();event.stopImmediatePropagation();
      current.control.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,button:0,detail:1}));
      blockClickUntil=performance.now()+450;
    }
    if(current.moved){
      event.preventDefault();event.stopImmediatePropagation();
      blockClickUntil=performance.now()+450;
      if(current.mode==='drawer'){
        if(event.type==='pointerup' && event.clientY-current.y>30)onDrawer(current.slug);
        else onDrawerPreview?.(current.slug,0);
      }
    }
    if(viewport.hasPointerCapture(event.pointerId))viewport.releasePointerCapture(event.pointerId);
  };
  viewport.addEventListener('pointerdown',event=>{
    blockClickUntil=0;stop();
    if(event.pointerType!=='touch' || !event.isPrimary)return;
    const target=event.target.closest('[data-project-drawer],a[data-object="drawer"]');
    press={id:event.pointerId,x:event.clientX,y:event.clientY,left:office.scrollLeft,explore:canExplore(),
      control:event.target.closest('button,a[data-object]'),
      slug:target?.dataset.projectDrawer||target?.dataset.slug,moved:false};
  },true);
  viewport.addEventListener('pointermove',event=>{
    if(!press || press.id!==event.pointerId)return;
    const dx=event.clientX-press.x,dy=event.clientY-press.y;
    if(!press.moved && Math.hypot(dx,dy)<10)return;
    if(!press.explore){press.moved=true;return;}
    const first=!press.moved;
    if(first){press.moved=true;press.mode=press.slug && dy>0 && dy>Math.abs(dx)*1.2?'drawer':'pan';viewport.setPointerCapture(event.pointerId);}
    event.preventDefault();event.stopImmediatePropagation();
    const now=performance.now();
    if(first)pan={x:dx,y:dy,dx:0,dy:0,vx:0,vy:0,time:now,last:now,left:press.left,first:true,drawer:press.mode==='drawer'?press.slug:null};
    if(pan){
      const dt=Math.max(8,now-pan.last);
      const weight=1-Math.exp(-dt/45);
      pan.vx+=(clamp((dx-pan.x)/dt,1.3)-pan.vx)*weight;
      pan.vy+=(clamp((dy-pan.y)/dt,1.0)-pan.vy)*weight;
      pan.x=dx;pan.y=dy;pan.last=now;schedule();
    }
  },{capture:true,passive:false});
  for(const name of ['pointerup','pointercancel'])viewport.addEventListener(name,end,{capture:true,passive:false});
  viewport.addEventListener('lostpointercapture',event=>{if(event.target===viewport)press=undefined;});
  viewport.addEventListener('click',event=>{
    if(performance.now()<blockClickUntil){event.preventDefault();event.stopImmediatePropagation();}
  },true);
  return {cancel(){
    if(press?.mode==='drawer')onDrawerPreview?.(press.slug,0);
    press=undefined;stop();blockClickUntil=performance.now()+500;
  }};
}
