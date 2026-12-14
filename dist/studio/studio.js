import {createOfficeWeather} from './office-weather.js?v=30';

import {createDocumentFlight} from './document-flight.js?v=30';
import {createOfficeClock} from './office-clock.js?v=30';
import {createOfficeLighting} from './office-lighting.js?v=30';
import {createRoomGuides} from './room-guides.js?v=30';
import {createDrawerGrab} from './drawer-grab.js?v=30';
import {createOfficePinch} from './office-pinch.js?v=30';
import {createOfficeTouch} from './office-touch.js?v=30';

const office=document.querySelector('#office');
office.dataset.build='30';
const reader=document.querySelector('#reader');
const host=document.querySelector('#scene');
const status=document.querySelector('#status');
const live=document.querySelector('#live');
const reference=document.querySelector('#reference');
const reset=document.querySelector('#reset');
const motion=document.querySelector('#motion');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const officeURL=new URL(location.href);
officeURL.hash='';
const projects=JSON.parse(document.querySelector('#projects-data').textContent).map((project)=>({
  ...project,href:new URL(project.href,document.baseURI).href,figure:new URL(project.figure,document.baseURI).href,dashboard:new URL(project.dashboard,document.baseURI).href
}));
const links=new Map(projects.map((project)=>[project.slug,document.querySelector('[data-project="'+project.slug+'"]')]));
for (const project of projects) links.get(project.slug).href=project.href;
// Keep the room's image URLs stable when history changes to a study directory.
const poster=document.querySelector('#reference-image');
poster.src=new URL(poster.getAttribute('src'),document.baseURI).href;
poster.srcset=poster.getAttribute('srcset').split(',').map((entry)=>{
  const [path,width]=entry.trim().split(/\s+/);
  return new URL(path,document.baseURI).href+' '+width;
}).join(', ');
const roomMap=document.querySelector('#room-map');
const menu=document.querySelector('#room-menu');
const posterMap=roomMap.cloneNode(true);
let sourceControl;
let parkedSlug;
try { parkedSlug=sessionStorage.getItem('arich-desk-file')==='body-performance'?'body-performance':undefined; } catch {}
let readerOrigin='drawer';
let returnAction;
let deskTransfer=false;
let lighting;
let pendingNightMix=0;
let weather,weatherState;
const deskControls=document.querySelector('#desk-controls');
const deskFocus=document.querySelector('[data-desk-focus]');
function updateDeskControls() {
  deskControls.hidden=!parkedSlug || !reader.hidden || Boolean(pickingSlug);
  deskControls.dataset.project=parkedSlug||'';
  deskControls.querySelectorAll('button').forEach(button=>button.disabled=busy);
  deskFocus.hidden=!parkedSlug;
  try {if(parkedSlug)sessionStorage.setItem('arich-desk-file',parkedSlug);else sessionStorage.removeItem('arich-desk-file');} catch {}
}
function centerScene(){if(sceneVisible)office.scrollLeft=Math.max(0,(office.scrollWidth-office.clientWidth)/2);}
async function focusDesk() {
  if(busy || !parkedSlug)return;
  if(pickingSlug && !await closePicker())return;
  menu.open=false;centerScene();
  if(sceneVisible)await scene.focusDesk(motionOff);
  updateDeskControls();
  deskControls.querySelector('[data-desk-read]').focus({preventScroll:true});
}
async function returnDeskFile() {
  if(busy || !parkedSlug)return;
  const project=projects.find(item=>item.slug===parkedSlug);
  cancelOperation();const operation=revision;setBusy(true);
  try {
    status.textContent='Mengembalikan map ke slot asal…';
    deskTransfer=true;
    if(scene)await scene.returnParkedFile(project.slug,motionOff || !sceneVisible);
    if(operation!==revision)return;
    parkedSlug=undefined;updateDeskControls();
    showCategoryFiles(project);
  } finally {deskTransfer=false;if(operation===revision)setBusy(false);}
}
deskFocus.addEventListener('click',focusDesk);
deskControls.querySelector('[data-desk-read]').addEventListener('click',()=>openStudy(projects.find(item=>item.slug===parkedSlug)));
deskControls.querySelector('[data-desk-return]').addEventListener('click',returnDeskFile);
deskControls.querySelector('[data-desk-room]').addEventListener('click',()=>scene?.restoreCamera(motionOff));

let desk;
let pickingSlug;
const picker=document.querySelector('#archive-picker');
const closeDrawer=document.querySelector('#close-drawer');
const drawerPrompt=matchMedia('(any-pointer:coarse)').matches?'Dorong ke dalam':'Klik dua kali';
closeDrawer.querySelector('span').textContent=drawerPrompt;
if(matchMedia('(any-pointer:coarse)').matches)closeDrawer.setAttribute('aria-label','Dorong gagang laci ke dalam untuk menutup.');
createRoomGuides({office,host,roomMap,closeDrawer,status});
const drawerGrab=createDrawerGrab({
  button:closeDrawer,
  reducedMotion:()=>motionOff,
  canGrab:()=>!busy && Boolean(pickingSlug) && reader.hidden,
  getTrack:()=>{
    let track;
    if(sceneVisible)track={open:scene.getCloseDrawerAnchor(pickingSlug,1),closed:scene.getCloseDrawerAnchor(pickingSlug,0)};
    else {
      const box=closeDrawer.getBoundingClientRect();
      track={open:{x:box.x+box.width/2,y:box.y+box.height/2},closed:{x:box.x+box.width/2,y:box.y+box.height/2-100}};
    }

    return track;
  },
  onGrab:()=>{setBusy(true);closeDrawer.querySelector('span').textContent='Geser ke dalam';},
  onProgress:progress=>{if(sceneVisible)scene.setDrawerProgress(pickingSlug,progress);},
  onRelease:async progress=>{
    if(progress<=.2){await closePicker(false,true);return;}
    await releaseDrawerGrab();
  },
  onCancel:()=>releaseDrawerGrab(),
  onKeyboardClose:()=>closePicker()
});
async function releaseDrawerGrab(){
  const slug=pickingSlug;
  if(!slug)return;
  setBusy(true);
  try {
    const project=projects.find(item=>item.drawerSlug===slug);
    if(sceneVisible)await scene.open(project.slug,motionOff,true);
  } finally {
    closeDrawer.querySelector('span').textContent=drawerPrompt;
    setBusy(false);
  }
}
let roomObjects;
let editorialDesk;
let editorialOrigin;
let editorialNavigation;
let projector;
let projectorOrigin;
let projectorNavigation;
let officePhone;
let phoneOrigin;
let phoneNavigation;
let objectFocusKind;
let objectScrollBefore=0;
let posterFocusAnimation;
let posterFocusPose;
let handleFrame;
let closingPicker;
const viewport=document.querySelector('#viewport');
async function openPhone(trigger,slug='rupiah-index'){
  if(busy || phoneOrigin)return;
  if(pickingSlug && !await closePicker())return;
  cancelOperation();const operation=revision;
  phoneOrigin={reader:!reader.hidden,scroll:reader.scrollTop,roomScroll:office.scrollLeft,trigger};
  objectFocusKind='phone';office.dataset.roomFocus='phone';menu.open=false;setBusy(true);
  try {
    officePhone ||= (await import('./office-phone.js?v=30')).createOfficePhone({
      reducedMotion:()=>motionOff,
      getOriginQuad:()=>sceneVisible?scene.getRoomObjectQuad('phone'):null,
      onClose:restorePhone,
      onEvidence:group=>openEvidence(projects.find(item=>item.slug==='rupiah-index'),phoneEntry,group),
      onStudy:followPhoneStudy
    });
    reader.hidden=true;setRoomEnabled(true);scene?.setVisible(sceneVisible);centerScene();
    if(sceneVisible)await scene.focusRoomObject('phone',motionOff);
    if(operation!==revision)return;
    await officePhone.open(trigger,{slug});
    if(phoneNavigation)await officePhone.close();
  } catch(error){
    await restorePhone();status.textContent='Catatan telepon belum dapat dimuat. Coba lagi.';
    console.error(error);
  } finally {if(operation===revision)setBusy(false);}
}
async function followPhoneStudy(slug,anchor){
  const project=projects.find(item=>item.slug===slug);
  if(!project || busy)return;
  if(!reader.hidden && activeProject?.slug!==slug)await returnToRoom({scroll:roomScroll});
  if(reader.hidden){
    if(pickingSlug && !await closePicker())return;
    await openStudy(project);
  }
  const content=project.embedded?reader.querySelector('iframe')?.contentDocument:reader;
  const section=anchor==='batasan'?'batas-heading':anchor+'-heading';
  const target=anchor?content?.querySelector('#'+CSS.escape(anchor))||content?.querySelector('#'+CSS.escape(section)):undefined;
  if(target){target.scrollIntoView({behavior:motionOff?'instant':'smooth',block:'start'});}
  else (reader.querySelector('iframe')||reader.querySelector('.study-main'))?.focus({preventScroll:true});
}
async function restorePhone(){
  if(!phoneOrigin)return;
  const origin=phoneOrigin;setBusy(true);
  try {
    if(sceneVisible)await scene.restoreRoomObject(motionOff);
    office.scrollLeft=origin.roomScroll;reader.hidden=!origin.reader;
    if(origin.reader){reader.scrollTop=origin.scroll;setRoomEnabled(false);scene?.setVisible(false);}
  } finally {
    phoneOrigin=undefined;objectFocusKind=undefined;delete office.dataset.roomFocus;setBusy(false);
    origin.trigger?.focus({preventScroll:true});
    if(phoneNavigation){
      const navigation=phoneNavigation;phoneNavigation=undefined;
      window.dispatchEvent(new PopStateEvent('popstate',navigation));
    }
  }
}
const phoneEntry=document.createElement('button');
phoneEntry.type='button';phoneEntry.dataset.phoneOpen='';phoneEntry.textContent='Telepon riset';
phoneEntry.addEventListener('click',()=>openPhone(phoneEntry));
menu.querySelector('.menu-content').append(phoneEntry);
async function openProjector(trigger,{bookReady=false}={}) {
  if(busy || projectorOrigin)return;
  if(pickingSlug && !await closePicker())return;
  cancelOperation();const operation=revision;
  projectorOrigin={reader:!reader.hidden,scroll:reader.scrollTop,roomScroll:bookReady?objectScrollBefore:office.scrollLeft,trigger};
  objectFocusKind='projector';office.dataset.roomFocus='projector';
  menu.open=false;setBusy(true);
  try {
    projector ||= (await import('./transparency-projector.js?v=30')).createTransparencyProjector({
      reducedMotion:()=>motionOff,
      tableOnly:()=>!sceneVisible || motionOff,
      getOriginQuad:()=>sceneVisible?scene.getRoomObjectQuad('projector'):roomOriginQuad('methods'),
      onChange:({labelIndex,alignment})=>scene?.setTransparencyProjection({labelIndex,alignment:alignment/100}),
      onClose:restoreProjector
    });
    reader.hidden=true;setRoomEnabled(true);scene?.setVisible(sceneVisible);
    scene?.setTransparencyProjection({labelIndex:1,alignment:0});
    if(!bookReady){
      centerScene();
      if(sceneVisible)await scene.focusRoomObject('projector',motionOff);
      else await movePosterFocus('methods');
    }
    if(operation!==revision)return;
    await projector.open(trigger);
    if(projectorNavigation)await projector.close();
  } catch(error) {
    await restoreProjector();
    status.textContent='Proyektor belum dapat dibuka. Coba lagi.';
    console.error(error);
  } finally {if(operation===revision)setBusy(false);}
}
async function restoreProjector() {
  if(!projectorOrigin)return;
  const origin=projectorOrigin;setBusy(true);
  try {
    if(sceneVisible){
      await scene.restoreRoomObject(motionOff);
      if(origin.reader)await scene.focusDrawer('karhutla-pulse',motionOff);
    } else await movePosterFocus('methods',true);
    scene?.setTransparencyProjection(null);
    office.scrollLeft=origin.roomScroll;reader.hidden=!origin.reader;
    if(origin.reader){
      reader.scrollTop=origin.scroll;setRoomEnabled(false);scene?.setVisible(false);
    }
  } finally {
    projectorOrigin=undefined;objectFocusKind=undefined;delete office.dataset.roomFocus;setBusy(false);
    origin.trigger?.focus({preventScroll:true});
    if(projectorNavigation){
      const navigation=projectorNavigation;projectorNavigation=undefined;
      window.dispatchEvent(new PopStateEvent('popstate',navigation));
    }
  }
}
const projectorEntry=document.createElement('button');
projectorEntry.type='button';projectorEntry.dataset.projectorOpen='';
projectorEntry.textContent='Proyektor · KarhutlaPulse';
projectorEntry.addEventListener('click',()=>openProjector(projectorEntry));
menu.querySelector('.menu-content').append(projectorEntry);
async function openEditorialDesk(trigger) {
  if(busy || editorialOrigin)return;
  if(pickingSlug && !await closePicker())return;
  cancelOperation();const operation=revision;
  editorialOrigin={reader:!reader.hidden,scroll:reader.scrollTop,roomScroll:office.scrollLeft,trigger};
  menu.open=false;setBusy(true);
  try {
    editorialDesk ||= (await import('./editorial-desk.js?v=30')).createEditorialDesk({
      reducedMotion:()=>motionOff,
      getOriginQuad:()=>sceneVisible?(scene.getEditorialQuad?.()||scene.getRoomObjectQuad('methods')):roomOriginQuad('methods'),
      onClose:restoreEditorialDesk
    });
    reader.hidden=true;setRoomEnabled(true);scene?.setVisible(sceneVisible);
    centerScene();
    if(sceneVisible)await scene.focusDesk(motionOff);
    else await movePosterFocus('methods');
    if(operation!==revision)return;
    await editorialDesk.open(trigger);
    if(editorialNavigation)await editorialDesk.close();
  } catch(error) {
    await restoreEditorialDesk();
    status.textContent='Meja redaksi belum dapat dibuka. Coba lagi.';
    console.error(error);
  } finally {if(operation===revision)setBusy(false);}
}
async function restoreEditorialDesk() {
  if(!editorialOrigin)return;
  const origin=editorialOrigin;setBusy(true);
  try {
    if(sceneVisible){
      if(origin.reader)await scene.focusDrawer('salifort-motors',motionOff);
      else await scene.restoreCamera(motionOff);
    } else await movePosterFocus('methods',true);
    office.scrollLeft=origin.roomScroll;
    reader.hidden=!origin.reader;
    if(origin.reader){
      reader.scrollTop=origin.scroll;setRoomEnabled(false);scene?.setVisible(false);
    }
  } finally {
    editorialOrigin=undefined;setBusy(false);
    origin.trigger?.focus({preventScroll:true});
    if(editorialNavigation){
      const navigation=editorialNavigation;editorialNavigation=undefined;
      window.dispatchEvent(new PopStateEvent('popstate',navigation));
    }
  }
}
const editorialEntry=document.createElement('button');
editorialEntry.type='button';editorialEntry.dataset.editorialOpen='';
editorialEntry.textContent='Meja redaksi · Salifort';
editorialEntry.addEventListener('click',()=>openEditorialDesk(editorialEntry));
menu.querySelector('.menu-content').append(editorialEntry);
async function movePosterFocus(kind,returning=false){
  posterFocusAnimation?.finish();
  if(!returning){
    const target=roomMap.querySelector('[data-object="'+kind+'"] polygon').getBoundingClientRect();
    const bounds=viewport.getBoundingClientRect();
    const x=target.left+target.width/2,y=target.top+target.height/2;
    viewport.style.transformOrigin=(x-bounds.left)+'px '+(y-bounds.top)+'px';
    posterFocusPose='translate('+(innerWidth/2-x)+'px,'+(innerHeight*.44-y)+'px) scale('+(innerWidth<600?1.35:1.8)+')';
  }
  const start=returning?posterFocusPose:'none',end=returning?'none':posterFocusPose;
  if(!motionOff){
    posterFocusAnimation=viewport.animate([{transform:start},{transform:end}],{duration:850,easing:'cubic-bezier(.22,.7,.2,1)',fill:'forwards'});
    await posterFocusAnimation.finished.catch(()=>{});
  }
  viewport.style.transform=end;posterFocusAnimation?.cancel();posterFocusAnimation=undefined;
  if(returning)viewport.style.transformOrigin='';
}
function roomOriginQuad(kind){
  if(sceneVisible)return scene.getRoomObjectQuad(kind);
  const polygon=roomMap.querySelector('[data-object="'+kind+'"] polygon');
  const matrix=polygon.getScreenCTM();
  return [...polygon.points].map(point=>{
    const projected=new DOMPoint(point.x,point.y).matrixTransform(matrix);
    return {x:projected.x,y:projected.y};
  });
}
async function restoreObjectFocus(kind,{handoff=false}={}){
  if(handoff){objectFocusKind=undefined;delete office.dataset.roomFocus;setBusy(false);return;}
  revision+=1;setBusy(true);
  try {
    if(sceneVisible)await scene.restoreRoomObject(motionOff);
    else await movePosterFocus(objectFocusKind,true);
  } finally {
    office.scrollLeft=objectScrollBefore;
    objectFocusKind=undefined;delete office.dataset.roomFocus;setBusy(false);
  }
}
async function openRoomObject(kind,trigger){
  if(busy)return;
  if(pickingSlug && !await closePicker())return;
  cancelOperation();const operation=revision;
  objectScrollBefore=office.scrollLeft;
  objectFocusKind=kind;office.dataset.roomFocus=kind;menu.open=false;setBusy(true);
  try {
    roomObjects ||= (await import('./room-objects.js?v=30')).createRoomObjects({projects,onClose:restoreObjectFocus,onProjector:trigger=>openProjector(trigger,{bookReady:true}),reducedMotion:()=>motionOff,getOriginQuad:roomOriginQuad});
    if(sceneVisible){centerScene();await scene.focusRoomObject(kind,motionOff);}
    else await movePosterFocus(kind);
    if(operation!==revision)return;
    await roomObjects.open(kind,trigger);
  } catch(error){
    await restoreObjectFocus();
    status.textContent='Objek belum dapat dibuka. Coba lagi.';
    console.error(error);
  } finally {if(operation===revision)setBusy(false);}
}
function positionDrawerHandle(){
  if(!pickingSlug || closeDrawer.hidden)return;
  let point;
  if(sceneVisible)point=scene.getCloseDrawerAnchor(pickingSlug);
  else {
    const bounds=roomMap.querySelector('[data-object="drawer"][data-slug="'+pickingSlug+'"] polygon').getBoundingClientRect();
    point={x:bounds.left+bounds.width/2,y:bounds.top+bounds.height*.65};
  }
  if(point && Number.isFinite(point.x) && Number.isFinite(point.y)){
    closeDrawer.style.left=Math.max(30,Math.min(innerWidth-30,point.x))+'px';
    closeDrawer.style.top=Math.max(35,Math.min(innerHeight-55,point.y))+'px';
  }
  handleFrame=requestAnimationFrame(positionDrawerHandle);
}

const roomObjectsData=JSON.parse(document.querySelector("#room-objects-data").textContent);
function restorePosterMap() {
  roomMap.setAttribute('viewBox',posterMap.getAttribute('viewBox'));
  roomMap.setAttribute('preserveAspectRatio',posterMap.getAttribute('preserveAspectRatio'));
  roomMap.querySelectorAll('polygon').forEach((shape,index)=>{
    shape.setAttribute('points',posterMap.querySelectorAll('polygon')[index].getAttribute('points'));
  });
}
function drawerControl(slug) {
  return sceneVisible ? host.querySelector('[data-project-drawer="'+slug+'"]') :
    roomMap.querySelector('[data-object="drawer"][data-slug="'+slug+'"]');
}
function currentDrawer(slug) {
  slug=projects.find(project=>project.slug===slug)?.drawerSlug||slug;
  return drawerControl(slug);
}
roomMap.addEventListener('click',async event=>{
  const link=event.target.closest('a[data-object]');
  if(!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button!==0) return;
  event.preventDefault();
  if(busy) return;
  if (link.dataset.object==='monitor' || link.dataset.object==='methods') {
    await openRoomObject(link.dataset.object,link);
    return;
  }
  const project=projects.find(item=>item.drawerSlug===link.dataset.slug);
  sourceControl=link;
  menu.open=false;
  if(link.dataset.object==='drawer' || link.dataset.object==='print') openDrawer(project);
});
async function openEvidence(project,trigger,group) {
  if(busy)return;
  if(pickingSlug && !await closePicker())return;
  sourceControl=trigger;menu.open=false;
  try {
    if(!desk){
      const {createEvidenceDesk}=await import('./evidence-desk.js?v=30');
      desk=createEvidenceDesk({projects,onStudy:chosen=>openStudy(chosen)});
    }
    await desk.open(project.slug,trigger,{group});
  } catch {location.assign(project.href+'#grafik');}
}
for(const link of menu.querySelectorAll('[data-evidence]')){
  link.addEventListener('click',event=>{
    if(event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    openEvidence(projects.find(project=>project.slug===link.dataset.evidence),link);
  });
}

let scene;
let sceneLoading;
let sceneVisible=false;
let requested3D=false;
let activationTask;
let pendingDrawerRequest;
let motionOff=media.matches;
let activeProject;
let busy=false;
let revision=0;
let fetchController;
let flight;
let roomScroll=window.scrollY;
const studyCache=new Map();
document.querySelector('.office-views').hidden=false;
motion.hidden=false;
motion.setAttribute('aria-pressed',String(motionOff));
office.classList.toggle('motion-off',motionOff);
history.scrollRestoration='manual';
history.replaceState({arichOffice:true,view:'room',scroll:roomScroll},'',location.href);

function setRoomEnabled(value) {
  office.inert=!value;
  office.setAttribute('aria-hidden',String(!value));
  scene?.setInteractive(value && !busy);
}
function setBusy(value) {
  busy=value;
  office.setAttribute('aria-busy',String(value));
  updateDeskControls();
  if(!value && reader.hidden){applyLighting();weather?.refresh();}
  for (const control of [live,reference,reset]) control.disabled=value || Boolean(pickingSlug);
  scene?.setInteractive(!value && reader.hidden);
}
function drawerMembers(project) {
  return projects.filter(item=>item.drawer===project.drawer).sort((a,b)=>a.slotIndex-b.slotIndex);
}
function hidePicker() {
  drawerGrab.reset();
  pickingSlug=undefined;
  picker.hidden=true;picker.replaceChildren();closeDrawer.hidden=true;
  cancelAnimationFrame(handleFrame);
  scene?.setPicking(undefined);
}
function closePicker(immediate=false,softClose=false) {
  if(closingPicker)return closingPicker;
  if(!pickingSlug)return Promise.resolve(false);
  closingPicker=closePickerOperation(immediate,softClose).finally(()=>{closingPicker=undefined;});
  return closingPicker;
}
async function closePickerOperation(immediate=false,softClose=false) {
  cancelOperation();const operation=revision;
  const slug=pickingSlug;
  hidePicker();setBusy(true);
  await scene?.close(immediate || motionOff,softClose);
  if(operation!==revision)return false;
  await scene?.restoreCamera(immediate || motionOff);
  if(operation!==revision)return false;
  setBusy(false);status.textContent='';
  drawerControl(slug)?.focus({preventScroll:true});
  return true;
}
async function prepareDrawer(project,operation=revision) {
  if (!scene || !sceneVisible || scene.isFileParked(project.slug))return;
  await scene.focusDrawer(project.slug,motionOff);
  if(operation!==revision)return;
  await scene.open(project.slug,motionOff);
}
async function openDrawer(project) {
  if(busy)return;
  if(requested3D && !sceneVisible){
    const request={project};pendingDrawerRequest=request;
    status.dataset.quiet='false';
    status.textContent='Menyiapkan laci 3D…';
    await activate3D();
    if(pendingDrawerRequest!==request)return;
    pendingDrawerRequest=undefined;
    status.dataset.quiet=String(sceneVisible);
    if(busy || !reader.hidden || objectFocusKind)return;
  }
  if(pickingSlug===project.drawerSlug){
    closeDrawer.dataset.grab='hint';
    closeDrawer.focus({preventScroll:true});
    return;
  }
  if(pickingSlug && !await closePicker())return;
  cancelOperation();const operation=revision;
  setBusy(true);sourceControl=drawerControl(project.drawerSlug);menu.open=false;
  try {
    status.textContent='Membuka laci '+project.drawerTitle+'…';
    await prepareDrawer(project,operation);
    if(operation!==revision)return;
    if(sceneVisible)office.scrollLeft=Math.max(0,(office.scrollWidth-office.clientWidth)/2);
    showCategoryFiles(project,drawerMembers(project)[0].slug);
  } catch(error){
    if(operation===revision){hidePicker();scene?.close(true);scene?.restoreCamera(true);setBusy(false);status.textContent='Laci belum dapat dibuka.';}
  }
}
function focusFile(slug) {
  const control=sceneVisible ? host.querySelector('[data-project-file="'+slug+'"]') :
    picker.querySelector('[data-choose-file="'+slug+'"]');
  control?.focus({preventScroll:true});
}
function showCategoryFiles(project,selectedSlug=project.slug) {
  const members=drawerMembers(project);
    pickingSlug=project.drawerSlug;
    const title=document.createElement('h2');title.textContent=project.drawerTitle;
    const list=document.createElement('div');list.className='archive-files';
    for(const member of members){
      const button=document.createElement('button');button.type='button';button.dataset.chooseFile=member.slug;
      button.style.setProperty('--folder-paper',member.paper||'#f5f1e8');
      button.style.setProperty('--folder-ink',member.ink||'#272c29');
      button.style.setProperty('--folder-accent',member.fileAccent||member.accent);
      const name=document.createElement('strong');name.textContent=member.title;
      const note=document.createElement('span');note.textContent=member.slug===parkedSlug?'Di meja · Baca studi':member.topic;
      button.append(name,note);
      button.addEventListener('click',()=>openStudy(member));
      list.append(button);
    }
    picker.replaceChildren(title,list);picker.hidden=sceneVisible;closeDrawer.hidden=false;
    closeDrawer.querySelector('span').textContent=drawerPrompt;
    scene?.setPicking(project.drawerSlug);
    cancelAnimationFrame(handleFrame);positionDrawerHandle();
    updateDeskControls();
    status.textContent=project.drawerTitle+' · '+members.length+' map. Pilih map untuk membaca.';
    setBusy(false);
    focusFile(selectedSlug);
}
window.addEventListener('message',event=>{
  const frame=reader.querySelector('iframe');
  if(event.origin!==location.origin || !frame || event.source!==frame.contentWindow || reader.hidden)return;
  if(event.data?.type==='arich-office-back'){
    if(busy){flight?.finish();scene?.finish();return;}
    history.back();
  }
  if(event.data?.type==='arich-office-focus-back')reader.querySelector('[data-office-back]')?.focus();
});
function highlight(slug) {
  for (const [key,link] of links) link.classList.toggle('is-selected',key===slug);
}
function cancelOperation() {
  revision+=1;
  fetchController?.abort();
  flight?.cancel();
  flight=undefined;
  scene?.finish();
}
function originQuad(project) {
  if (scene && sceneVisible) {
    const quad=scene.getFileQuad(project.slug);
    if (quad.every(point=>Number.isFinite(point.x) && Number.isFinite(point.y)) && Math.max(...quad.map(p=>p.x))-Math.min(...quad.map(p=>p.x))>1 && Math.max(...quad.map(p=>p.y))-Math.min(...quad.map(p=>p.y))>1) return quad;
  }
  const rect=(currentDrawer(project.slug) || links.get(project.slug)).getBoundingClientRect();
  const left=Math.max(12,rect.left),top=Math.max(12,Math.min(innerHeight-110,rect.top));
  const width=Math.min(rect.width,innerWidth-left-12),height=90;
  return [{x:left,y:top},{x:left+width,y:top},{x:left+width,y:top+height},{x:left,y:top+height}];
}
async function fetchStudy(project,signal) {
  if (studyCache.has(project.slug)) return studyCache.get(project.slug);
  const response=await fetch(project.href,{signal});
  if (!response.ok) throw new Error('Halaman studi belum tersedia.');
  const html=await response.text();
  const documentStudy=new DOMParser().parseFromString(html,'text/html');
  if(project.embedded){
    if(!documentStudy.querySelector('main'))throw new Error('Isi studi belum dapat dibaca.');
    const result={title:documentStudy.title,embedded:true};
    studyCache.set(project.slug,result);return result;
  }
  const content=documentStudy.querySelector('main.study-main');
  if (!content) throw new Error('Isi studi belum dapat dibaca.');
  for (const element of content.querySelectorAll('[href],[src]')) {
    for (const attribute of ['href','src']) {
      if (element.hasAttribute(attribute)) element.setAttribute(attribute,new URL(element.getAttribute(attribute),project.href).href);
    }
  }
  for (const back of content.querySelectorAll('.back-pill')) {
    back.href=officeURL.href+'#lemari-'+project.slug;
    back.dataset.officeBack='';
    back.textContent='← Kembali ke laci';
  }
  const result={content:content.outerHTML,title:documentStudy.title};
  studyCache.set(project.slug,result);
  return result;
}
async function mountStudy(project,study) {
  reader.replaceChildren();
  reader.style.setProperty('--study-accent',project.embedded?(project.fileAccent||project.accent):project.accent);
  reader.dataset.embedded=String(Boolean(project.embedded));
  const bar=document.createElement('header');
  bar.className='reader-bar';
  const back=document.createElement('a');
  back.href=officeURL.href+'#lemari-'+project.slug;
  back.dataset.officeBack='';
  back.textContent=readerOrigin==='desk'?'← Kembali ke meja':'← Kembali ke laci';
  const tab=document.createElement('span');
  tab.className='reader-tab';
  tab.textContent=project.title;
  bar.append(back,tab);
  {
    const phoneButton=document.createElement('button');phoneButton.type='button';
    phoneButton.dataset.phoneOpen='';phoneButton.textContent='Tanya lewat telepon';
    phoneButton.addEventListener('click',()=>openPhone(phoneButton,project.slug));bar.append(phoneButton);
  }
  if(project.slug==='karhutla-pulse'){
    const projectButton=document.createElement('button');projectButton.type='button';
    projectButton.dataset.projectorOpen='';projectButton.textContent='Buka proyektor';
    projectButton.addEventListener('click',()=>openProjector(projectButton));bar.append(projectButton);
  }
  if(project.slug==='salifort-motors'){
    const edit=document.createElement('button');edit.type='button';
    edit.dataset.editorialOpen='';edit.textContent='Ke meja redaksi';
    edit.addEventListener('click',()=>openEditorialDesk(edit));bar.append(edit);
  }
  if(project.slug==='body-performance' && !parkedSlug){
    const park=document.createElement('button');park.type='button';park.dataset.parkFile='';park.textContent='Taruh di meja';
    park.addEventListener('click',()=>{if(busy)return;returnAction='park';setBusy(true);history.back();});bar.append(park);
  }
  let frameReady;
  if(project.embedded){
    const frame=document.createElement('iframe');
    frame.className='body-study-frame';frame.title='Studi BodyPerformance';frame.tabIndex=0;
    const url=new URL(project.href);url.searchParams.set('office','1');
    frameReady=new Promise(resolve=>{
      const timer=setTimeout(resolve,8000);
      frame.addEventListener('load',()=>{clearTimeout(timer);resolve();},{once:true});
    });
    frame.src=url.href;reader.append(bar,frame);
  } else {
    const fragment=document.createElement('div');
    fragment.innerHTML=study.content;
    reader.append(bar,...fragment.childNodes);
  }
  reader.hidden=false;
  reader.scrollTop=0;
  document.body.style.overflow='hidden';
  setRoomEnabled(false);
  scene?.setVisible(false);
  document.title=study.title;
  await frameReady;
  (reader.querySelector('iframe')||reader.querySelector('.study-main')).focus({preventScroll:true});
}
async function openStudy(project,fromHistory=false) {
  if (busy && !fromHistory) return;
  cancelOperation();
  hidePicker();
  const operation=revision;
  setBusy(true);
  activeProject=project;
  readerOrigin=parkedSlug===project.slug?'desk':'drawer';
  if(readerOrigin==='desk')centerScene();
  if (!fromHistory) {
    roomScroll=window.scrollY;
    history.replaceState({arichOffice:true,view:'room',scroll:roomScroll,selected:project.slug,origin:readerOrigin},'',officeURL.href+'#lemari-'+project.slug);
  }
  highlight(project.slug);
  status.textContent='Membuka '+project.title+'…';
  fetchController=new AbortController();
  try {
    const [study]=await Promise.all([
      fetchStudy(project,fetchController.signal),
      readerOrigin==='desk' && sceneVisible?scene.focusDesk(motionOff):prepareDrawer(project,operation)
    ]);
    if (operation!==revision) return;
    status.textContent='Mengambil berkas '+project.title+'…';
    if (scene && sceneVisible && readerOrigin!=='desk') await scene.liftFile(project.slug,motionOff);
    if (operation!==revision) return;
    if (!motionOff && typeof Element.prototype.animate==='function') {
      flight=createDocumentFlight(project,originQuad(project));
      scene?.setFileVisible(project.slug,false);
      await flight.expand();
      if (operation!==revision) return;
    }
    if (!fromHistory) history.pushState({arichOffice:true,view:'study',slug:project.slug,scroll:roomScroll,origin:readerOrigin},'',project.href);
    await mountStudy(project,study);
    if (operation!==revision)return;
    if (flight) {
      await flight.revealReader();
      if (operation!==revision) return;
      flight.remove();flight=undefined;
    }
  } catch (error) {
    if (operation!==revision) return;
    flight?.cancel();flight=undefined;
    scene?.close(true);scene?.restoreCamera(true);
    setRoomEnabled(true);
    document.body.style.overflow='';
    if (fromHistory) history.replaceState({arichOffice:true,view:'room',scroll:roomScroll},'',officeURL.href);
    if (error.name!=='AbortError') {
      status.replaceChildren(document.createTextNode('Studi belum dapat dimuat. '));
      const direct=document.createElement('a');
      direct.href=project.href;
      direct.textContent='Buka halaman langsung';
      status.append(direct);
    }
  } finally {
    if (operation===revision) setBusy(false);
  }
}
async function returnToRoom(state) {
  const action=returnAction;returnAction=undefined;
  cancelOperation();
  deskTransfer=action==='park';
  const operation=revision;
  setBusy(true);
  const project=activeProject;
  if(action==='park' && sceneVisible)scene?.prepareDeskTransfer(project.slug);
  try {
    if (project && !reader.hidden && !motionOff && typeof Element.prototype.animate==='function') {
      flight=createDocumentFlight(project,originQuad(project),true);
      await flight.coverReader();
      if (operation!==revision) return;
    }
    reader.hidden=true;
    if(project?.embedded)reader.replaceChildren();
    document.body.style.overflow='';
    setRoomEnabled(true);
    scene?.setVisible(sceneVisible);
    window.scrollTo(0,state?.scroll??roomScroll);
    document.title='The Arich Research · Ruang riset';
    status.textContent='Mengembalikan berkas '+(project?.title||'')+'…';
    if (flight) {
      flight.setOrigin(originQuad(project));
      await flight.contract();
      if (operation!==revision) return;
      scene?.setFileVisible(project.slug,true);
      flight.remove();flight=undefined;
    }
    if(project)scene?.setFileVisible(project.slug,true);
    if(action==='park' && project?.slug==='body-performance'){
      deskTransfer=true;
      if(sceneVisible){await scene.parkFile(project.slug,motionOff);if(operation!==revision)return;await scene.close(motionOff);}
      if(operation!==revision)return;
      parkedSlug=project.slug;hidePicker();updateDeskControls();
      if(sceneVisible)await scene.focusDesk(motionOff);
      status.textContent='BodyPerformance ada di meja.';
      setBusy(false);deskControls.querySelector('[data-desk-read]').focus({preventScroll:true});return;
    }
    if(project?.slug===parkedSlug){
      hidePicker();if(sceneVisible)await scene.focusDesk(motionOff);
      if(operation!==revision)return;
      updateDeskControls();setBusy(false);deskControls.querySelector('[data-desk-read]').focus({preventScroll:true});return;
    }
    if (scene && project) await scene.lowerFile(project.slug,motionOff);
    if (operation!==revision) return;
    if(project)showCategoryFiles(project);
    else setBusy(false);
  } catch (error) {
    if (error.name!=='AbortError') console.error(error);
  } finally {
    deskTransfer=false;
    if (operation===revision) setBusy(false);
  }
}
function activate3D() {
  if(activationTask)return activationTask;
  requested3D=true;
  activationTask=activate3DOperation().finally(()=>{activationTask=undefined;});
  return activationTask;
}
async function activate3DOperation() {
  live.disabled=true;
  status.textContent='Memuat ruang kantor 3D…';
  try {
    sceneLoading ||= import('./office-scene.js?v=30').then(({createOfficeScene})=>createOfficeScene(host,projects,(slug,kind)=>{
      if(kind==='phone'){openPhone(host.querySelector('.phone-target'));return;}
      const project=projects.find(item=>kind==='file' || kind==='desk-file'?item.slug===slug:item.drawerSlug===slug);
      sourceControl=kind==='file'?host.querySelector('[data-project-file="'+slug+'"]'):drawerControl(project.drawerSlug);
      if(kind==='file' || kind==='desk-file')openStudy(project);else openDrawer(project);
    },()=>{
      lighting?.dispose();lighting=undefined;
      scene=undefined;
      sceneLoading=undefined;
      showPoster();
      status.textContent='3D terhenti. Pilih objek pada gambar kantor.';
    },roomObjectsData)).catch((error)=>{sceneLoading=undefined;throw error;});
    scene=await sceneLoading;
    if(!lighting){const context=scene.getLightingContext();lighting=createOfficeLighting(context.scene,context.renderer,{canApply:()=>!busy && reader.hidden,onChange:weight=>{host.dataset.nightMixApplied=String(weight);scene.setDaylightWeight(1-weight,motionOff || !(weatherState?.rain>.001));}});}
    scene.setWeather({...weatherState,staticRain:motionOff});
    lighting.setWeather(weatherState);
    await lighting.setNightMix(weatherState?.night??pendingNightMix);
    if (!requested3D || busy || !reader.hidden || pickingSlug) {requested3D=false;return;}
    sceneVisible=true;
    host.hidden=false;
    centerScene();
    scene.setVisible(reader.hidden);
    scene.setInteractive(reader.hidden && !busy);
    scene.setReducedMotion(motionOff);
    if(parkedSlug && !scene.isFileParked(parkedSlug)){await scene.open(parkedSlug,true);await scene.liftFile(parkedSlug,true);await scene.parkFile(parkedSlug,true);await scene.close(true);scene.reset();}
    applyLighting();weather?.refresh();
    let firstVisit=false;
    try {firstVisit=!sessionStorage.getItem('arich-entered');sessionStorage.setItem('arich-entered','1');} catch {}
    if (firstVisit && !motionOff) scene.enter();

    reset.hidden=false;
    live.setAttribute('aria-pressed','true');
    reference.setAttribute('aria-pressed','false');
    if (!busy && reader.hidden) status.textContent=office.scrollWidth>office.clientWidth?'Pilih laci atau bingkai kategori. Geser ruang untuk melihat objek lain.':'Pilih laci atau bingkai untuk membuka kategori.';
  } catch (error) {
    showPoster();
    status.textContent='3D belum dapat dimuat. Gambar kantor tetap dapat dipilih.';
    console.error(error);
  } finally {
    live.disabled=false;
  }
}
function showPoster() {
  requested3D=false;
  sceneVisible=false;
  scene?.setVisible(false);
  host.hidden=true;
  restorePosterMap();
  reset.hidden=true;
  live.setAttribute('aria-pressed','false');
  reference.setAttribute('aria-pressed','true');
}
for (const project of projects) {
  links.get(project.slug).addEventListener('click',(event)=>{
    if (event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    sourceControl=links.get(project.slug);
    menu.open=false;
    openStudy(project);
  });
}
reader.addEventListener('click',(event)=>{
  const back=event.target.closest('[data-office-back]');
  if (!back || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (busy) {flight?.finish();scene?.finish();return;}
  history.back();
});
window.addEventListener('popstate',(event)=>{
  const state=event.state;
  if(phoneOrigin){
    phoneNavigation={state};scene?.finish();
    if(officePhone?.isOpen)officePhone.close();
    return;
  }
  if(projectorOrigin){
    projectorNavigation={state};scene?.finish();posterFocusAnimation?.finish();
    if(projector?.isOpen)projector.close();
    return;
  }
  if(editorialOrigin){
    editorialNavigation={state};
    scene?.finish();posterFocusAnimation?.finish();
    if(editorialDesk?.isOpen)editorialDesk.close();
    return;
  }
  if(deskTransfer){scene?.finish();setTimeout(()=>window.dispatchEvent(new PopStateEvent('popstate',{state})),16);return;}
  if (!state?.arichOffice) {location.reload();return;}
  if (state.view==='study') {
    const project=projects.find((item)=>item.slug===state.slug);
    if (project) openStudy(project,true);
  } else returnToRoom(state);
});
window.addEventListener('keydown',(event)=>{
  if (event.key==='Escape') {
    if(pendingDrawerRequest){pendingDrawerRequest=undefined;status.dataset.quiet='true';status.textContent='';return;}
    if(phoneOrigin){
      if(busy)scene?.finish();else officePhone?.close();
      return;
    }
    if(drawerGrab.held){drawerGrab.cancel();return;}
    if(projectorOrigin){
      if(busy){scene?.finish();posterFocusAnimation?.finish();}
      else projector?.close();
      return;
    }
    if(editorialOrigin){
      if(busy){scene?.finish();posterFocusAnimation?.finish();}
      else editorialDesk?.close();
      return;
    }
    if (busy) {
      if(objectFocusKind){scene?.finish();posterFocusAnimation?.finish();return;}
      if(deskTransfer){scene?.finish();flight?.finish();return;}
      if (!reader.hidden) {
        flight?.finish();
        scene?.finish();
        return;
      }
      cancelOperation();
      hidePicker();scene?.close(true);scene?.restoreCamera(true);
      setRoomEnabled(true);
      setBusy(false);
      history.replaceState({arichOffice:true,view:'room',scroll:roomScroll},'',officeURL.href);
      status.textContent='Pilih satu riset.';
      const target=sourceControl?.getClientRects().length?sourceControl:currentDrawer(activeProject?.slug);
      target?.focus({preventScroll:true});
    } else if (!reader.hidden) history.back();
    else if(pickingSlug)closePicker();
  }
  if (event.key==='Tab' && !reader.hidden) {
    const controls=[...reader.querySelectorAll('a[href],button,[tabindex="0"]')];
    const first=controls[0],last=controls.at(-1);
    if (!reader.contains(document.activeElement)) {event.preventDefault();(event.shiftKey?last:first)?.focus();}
    else if (event.shiftKey && document.activeElement===reader.querySelector('.study-main')) {event.preventDefault();first?.focus();}
    else if (event.shiftKey && document.activeElement===first) {event.preventDefault();last?.focus();}
    else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first?.focus();}
  }
});
live.addEventListener('click',activate3D);
reference.addEventListener('click',()=>{pendingDrawerRequest=undefined;status.dataset.quiet='true';showPoster();});
reset.addEventListener('click',()=>scene?.reset());
motion.addEventListener('click',()=>{
  motionOff=!motionOff;
  motion.setAttribute('aria-pressed',String(motionOff));
  office.classList.toggle('motion-off',motionOff);
  scene?.setReducedMotion(motionOff);weather?.refresh();
  if (motionOff) {scene?.finish();flight?.finish();}
});
media.addEventListener('change',(event)=>{
  motionOff=event.matches;
  motion.setAttribute('aria-pressed',String(motionOff));
  office.classList.toggle('motion-off',motionOff);
  scene?.setReducedMotion(motionOff);weather?.refresh();
  if (motionOff) {scene?.finish();flight?.finish();}
});
office.addEventListener('wheel',event=>{
  if (event.ctrlKey || menu.open || !reader.hidden || office.scrollWidth<=office.clientWidth || Math.abs(event.deltaX)>=Math.abs(event.deltaY)) return;
  const before=office.scrollLeft;
  office.scrollLeft+=event.deltaY;
  if (office.scrollLeft!==before) event.preventDefault();
},{passive:false});
window.addEventListener('resize',()=>{scene?.resize();flight?.finish();});
updateDeskControls();
document.addEventListener('visibilitychange',()=>{if(document.hidden){scene?.finish();flight?.finish();}});
const initialSlug=location.hash.replace('#lemari-','');
if (links.has(initialSlug)) highlight(initialSlug);
if (office.scrollWidth>office.clientWidth) {
  const first=currentDrawer(links.has(initialSlug)?initialSlug:projects[0].slug);
  const rect=first.getBoundingClientRect();
  office.scrollLeft+=rect.left+rect.width/2-innerWidth/2;
  status.textContent='Pilih laci untuk membaca. Geser ruang untuk melihat objek lain.';
}

const touchControls=createOfficeTouch({viewport,office,
  reducedMotion:()=>motionOff,
  onDrawerPreview:(slug,progress)=>{if(sceneVisible)scene.setDrawerProgress(slug,progress);},
  onPan:(dx,dy,first)=>sceneVisible && scene.panTouch(dx,dy,first),
  canExplore:()=>!busy && reader.hidden && !pickingSlug && !objectFocusKind,
  onDrawer:slug=>{const project=projects.find(item=>item.drawerSlug===slug);if(project)openDrawer(project);}
});
createOfficePinch({office,
  canPinch:()=>sceneVisible && !busy && reader.hidden && !objectFocusKind && !menu.open,
  reducedMotion:()=>motionOff,
  onCancelSingle:()=>touchControls.cancel(),
  onBegin:(x,y)=>scene.beginTouchZoom(x,y),
  onScale:scale=>scene.scaleTouchZoom(scale)
});
if (!navigator.connection?.saveData) {
  requestAnimationFrame(()=>activate3D());
}

const posterCache=new Map();
function preloadPoster(source){
  let cached=posterCache.get(source.src);
  if(!cached){const image=new Image();image.srcset=source.srcset;image.src=source.src;cached=image.decode().then(()=>image);posterCache.set(source.src,cached);}
  return cached;
}
const dayPoster={src:poster.src.replace('office-corner-night-','office-corner-'),srcset:poster.srcset.replaceAll('office-corner-night-','office-corner-')};
const nightPoster={src:new URL('office-corner-night-preview.webp?v=30',import.meta.url).href,
  srcset:new URL('office-corner-night-preview.webp?v=30',import.meta.url).href+' 1920w, '+new URL('office-corner-night-display.webp?v=30',import.meta.url).href+' 3840w'};
let posterRevision=0;
const nightOverlay=document.createElement('img');
nightOverlay.className='night-reference-overlay';nightOverlay.alt='';nightOverlay.hidden=true;
poster.after(nightOverlay);
async function applyPosterMix(mix){
  const operation=++posterRevision;
  const partial=mix>0 && mix<1;
  const source=mix===1?nightPoster:dayPoster;
  try {
    await preloadPoster(source);
    if(partial){await preloadPoster(nightPoster);if(nightOverlay.getAttribute('src')!==nightPoster.src){nightOverlay.srcset=nightPoster.srcset;nightOverlay.src=nightPoster.src;}}
    if(operation!==posterRevision || busy || !reader.hidden)return;
    poster.srcset=source.srcset;poster.src=source.src;
    nightOverlay.style.opacity=String(mix);nightOverlay.hidden=!partial;office.dataset.posterNightMix=String(mix);
    document.querySelector('.master-link').href=new URL(mix>=.5?'office-corner-night-4k.png':'office-corner-4k.png',import.meta.url).href;
  } catch {}
}
async function applyLighting(){
  if(busy || !reader.hidden)return;
  const mix=weatherState?.night??pendingNightMix;
  office.dataset.nightMix=String(mix);office.dataset.officeTheme=mix>=.5?'night':'day';
  if(!sceneVisible)applyPosterMix(mix);
  if(lighting && sceneVisible){try {await lighting.setNightMix(mix);}catch(error){console.warn('Pencahayaan belum tersedia.',error);}}
}
weather=createOfficeWeather({menu,office,reducedMotion:()=>motionOff,
  canAnimate:()=>!busy && reader.hidden,
  onChange:state=>{
    weatherState=state;office.dataset.weatherState=JSON.stringify(state);
    scene?.setWeather({...state,staticRain:motionOff});
    lighting?.setWeather(state);
    office.style.setProperty('--weather-cloud',String(state.cloud));
    office.style.setProperty('--weather-blue',String(state.blue));
    applyLighting();
  },
  onFrame:seconds=>{if(sceneVisible && reader.hidden)scene?.updateWeather(seconds);}
});
createOfficeClock({onChange:weight=>{pendingNightMix=weight;weather.setClockNight(weight);}});
