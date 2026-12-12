// Touch gestures share the same drawer and object actions as keyboard and mouse.
export function createOfficeTouch({viewport,office,canExplore,onDrawer,onPan}) {
  let press,blockClickUntil=0;
  const end=event=>{
    if(!press || event.pointerId!==press.id)return;
    const current=press;press=undefined;
    if(!current.moved && event.type==='pointerup' && current.control){
      event.preventDefault();event.stopImmediatePropagation();
      current.control.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,button:0,detail:1}));
      blockClickUntil=performance.now()+450;
    }
    if(current.moved){
      event.preventDefault();event.stopImmediatePropagation();
      blockClickUntil=performance.now()+450;
      if(current.mode==='drawer' && event.type==='pointerup' && event.clientY-current.y>30)onDrawer(current.slug);
    }
    if(viewport.hasPointerCapture(event.pointerId))viewport.releasePointerCapture(event.pointerId);
  };
  viewport.addEventListener('pointerdown',event=>{
    blockClickUntil=0;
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
    if(press.mode==='pan'){
      if(office.scrollWidth>office.clientWidth+1)office.scrollLeft=press.left-dx;
      else onPan?.(dx,dy,first);
    }
  },{capture:true,passive:false});
  for(const name of ['pointerup','pointercancel'])viewport.addEventListener(name,end,{capture:true,passive:false});
  viewport.addEventListener('lostpointercapture',event=>{if(event.target===viewport)press=undefined;});
  viewport.addEventListener('click',event=>{
    if(performance.now()<blockClickUntil){event.preventDefault();event.stopImmediatePropagation();}
  },true);
}
