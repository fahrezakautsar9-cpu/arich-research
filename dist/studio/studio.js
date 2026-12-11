
import {createDocumentFlight} from './document-flight.js?v=9';

const office=document.querySelector('#office');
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
let desk;
let pickingSlug;
const picker=document.querySelector('#archive-picker');
const closeDrawer=document.querySelector('#close-drawer');
let roomObjects;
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
    menu.open=false;
    try {
      roomObjects ||= (await import('./room-objects.js?v=9')).createRoomObjects({projects});
      roomObjects.open(link.dataset.object,link);
    } catch { location.assign(link.href.baseVal || link.href); }
    return;
  }
  const project=projects.find(item=>item.drawerSlug===link.dataset.slug);
  sourceControl=link;
  menu.open=false;
  if(link.dataset.object==='drawer' || link.dataset.object==='print') openDrawer(project);
});
async function openEvidence(project,trigger) {
  if(busy)return;
  if(pickingSlug && !await closePicker())return;
  sourceControl=trigger;menu.open=false;
  try {
    if(!desk){
      const {createEvidenceDesk}=await import('./evidence-desk.js?v=9');
      desk=createEvidenceDesk({projects,onStudy:chosen=>openStudy(chosen)});
    }
    await desk.open(project.slug,menu.querySelector('summary'));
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
  for (const control of [live,reference,reset]) control.disabled=value || Boolean(pickingSlug);
  scene?.setInteractive(!value && reader.hidden);
}
function drawerMembers(project) {
  return projects.filter(item=>item.drawer===project.drawer).sort((a,b)=>a.slotIndex-b.slotIndex);
}
function hidePicker() {
  pickingSlug=undefined;
  picker.hidden=true;picker.replaceChildren();closeDrawer.hidden=true;
  scene?.setPicking(undefined);
}
async function closePicker(immediate=false) {
  cancelOperation();const operation=revision;
  const slug=pickingSlug;
  hidePicker();setBusy(true);
  await scene?.close(immediate || motionOff);
  if(operation!==revision)return false;
  await scene?.restoreCamera(immediate || motionOff);
  if(operation!==revision)return false;
  setBusy(false);status.textContent='';
  drawerControl(slug)?.focus({preventScroll:true});
  return true;
}
async function prepareDrawer(project) {
  if (!scene || !sceneVisible)return;
  await scene.focusDrawer(project.slug,motionOff);
  await scene.open(project.slug,motionOff);
}
async function openDrawer(project) {
  if(busy)return;
  if(pickingSlug && !await closePicker())return;
  cancelOperation();const operation=revision;
  setBusy(true);sourceControl=drawerControl(project.drawerSlug);menu.open=false;
  try {
    status.textContent='Membuka laci '+project.drawerTitle+'…';
    await prepareDrawer(project);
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
      const note=document.createElement('span');note.textContent=member.topic;
      button.append(name,note);
      button.addEventListener('click',()=>openStudy(member));
      list.append(button);
    }
    picker.replaceChildren(title,list);picker.hidden=sceneVisible;closeDrawer.hidden=false;
    scene?.setPicking(project.drawerSlug);
    status.textContent=sceneVisible?'Klik map 3D yang ingin dibaca.':'Pilih map yang ingin dibaca.';
    setBusy(false);
    focusFile(selectedSlug);
}
closeDrawer.addEventListener('click',()=>closePicker());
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
  reader.style.setProperty('--study-accent',project.fileAccent||project.accent);
  reader.dataset.embedded=String(Boolean(project.embedded));
  const bar=document.createElement('header');
  bar.className='reader-bar';
  const back=document.createElement('a');
  back.href=officeURL.href+'#lemari-'+project.slug;
  back.dataset.officeBack='';
  back.textContent='← Kembali ke laci';
  const tab=document.createElement('span');
  tab.className='reader-tab';
  tab.textContent=project.title;
  bar.append(back,tab);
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
  if (!fromHistory) {
    roomScroll=window.scrollY;
    history.replaceState({arichOffice:true,view:'room',scroll:roomScroll,selected:project.slug},'',officeURL.href+'#lemari-'+project.slug);
  }
  highlight(project.slug);
  status.textContent='Membuka '+project.title+'…';
  fetchController=new AbortController();
  try {
    const [study]=await Promise.all([
      fetchStudy(project,fetchController.signal),
      prepareDrawer(project)
    ]);
    if (operation!==revision) return;
    status.textContent='Mengambil berkas '+project.title+'…';
    if (scene && sceneVisible) await scene.liftFile(project.slug,motionOff);
    if (operation!==revision) return;
    if (!motionOff && typeof Element.prototype.animate==='function') {
      flight=createDocumentFlight(project,originQuad(project));
      scene?.setFileVisible(project.slug,false);
      await flight.expand();
      if (operation!==revision) return;
    }
    if (!fromHistory) history.pushState({arichOffice:true,view:'study',slug:project.slug,scroll:roomScroll},'',project.href);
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
  cancelOperation();
  const operation=revision;
  setBusy(true);
  const project=activeProject;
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
    if (scene && project) await scene.lowerFile(project.slug,motionOff);
    if (operation!==revision) return;
    if(project)showCategoryFiles(project);
    else setBusy(false);
  } catch (error) {
    if (error.name!=='AbortError') console.error(error);
  } finally {
    if (operation===revision) setBusy(false);
  }
}
async function activate3D() {
  requested3D=true;
  live.disabled=true;
  status.textContent='Memuat ruang kantor 3D…';
  try {
    sceneLoading ||= import('./office-scene.js?v=9').then(({createOfficeScene})=>createOfficeScene(host,projects,(slug,kind)=>{
      const project=projects.find(item=>kind==='file'?item.slug===slug:item.drawerSlug===slug);
      sourceControl=kind==='file'?host.querySelector('[data-project-file="'+slug+'"]'):drawerControl(project.drawerSlug);
      if(kind==='file')openStudy(project);else openDrawer(project);
    },()=>{
      scene=undefined;
      sceneLoading=undefined;
      showPoster();
      status.textContent='3D terhenti. Pilih objek pada gambar kantor.';
    },roomObjectsData)).catch((error)=>{sceneLoading=undefined;throw error;});
    scene=await sceneLoading;
    if (!requested3D || busy || !reader.hidden) {requested3D=false;return;}
    sceneVisible=true;
    host.hidden=false;
    scene.setVisible(reader.hidden);
    scene.setInteractive(reader.hidden && !busy);
    scene.setReducedMotion(motionOff);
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
  if (!state?.arichOffice) {location.reload();return;}
  if (state.view==='study') {
    const project=projects.find((item)=>item.slug===state.slug);
    if (project) openStudy(project,true);
  } else returnToRoom(state);
});
window.addEventListener('keydown',(event)=>{
  if (event.key==='Escape') {
    if (busy) {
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
reference.addEventListener('click',showPoster);
reset.addEventListener('click',()=>scene?.reset());
motion.addEventListener('click',()=>{
  motionOff=!motionOff;
  motion.setAttribute('aria-pressed',String(motionOff));
  office.classList.toggle('motion-off',motionOff);
  scene?.setReducedMotion(motionOff);
  if (motionOff) {scene?.finish();flight?.finish();}
});
media.addEventListener('change',(event)=>{
  motionOff=event.matches;
  motion.setAttribute('aria-pressed',String(motionOff));
  office.classList.toggle('motion-off',motionOff);
  scene?.setReducedMotion(motionOff);
  if (motionOff) {scene?.finish();flight?.finish();}
});
office.addEventListener('wheel',event=>{
  if (event.ctrlKey || menu.open || !reader.hidden || office.scrollWidth<=office.clientWidth || Math.abs(event.deltaX)>=Math.abs(event.deltaY)) return;
  const before=office.scrollLeft;
  office.scrollLeft+=event.deltaY;
  if (office.scrollLeft!==before) event.preventDefault();
},{passive:false});
window.addEventListener('resize',()=>{scene?.resize();flight?.finish();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){scene?.finish();flight?.finish();}});
const initialSlug=location.hash.replace('#lemari-','');
if (links.has(initialSlug)) highlight(initialSlug);
if (office.scrollWidth>office.clientWidth) {
  const first=currentDrawer(links.has(initialSlug)?initialSlug:projects[0].slug);
  const rect=first.getBoundingClientRect();
  office.scrollLeft+=rect.left+rect.width/2-innerWidth/2;
  status.textContent='Pilih laci untuk membaca. Geser ruang untuk melihat objek lain.';
}

if (innerWidth>=760 && !motionOff && !navigator.connection?.saveData) {
  requestAnimationFrame(()=>activate3D());
}
