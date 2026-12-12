const clamp=value=>Math.max(0,Math.min(1,Number(value)||0));
const labels={auto:'Ikuti waktu',sunny:'Cerah',cloudy:'Mendung',rain:'Hujan tipis',blue:'Blue hour'};
const demoSteps=[
  {mode:'sunny',duration:8000,hold:5000},
  {mode:'cloudy',duration:8000,hold:7000},
  {mode:'rain',duration:10000,hold:10000},
  {mode:'blue',duration:12000,hold:0}
];

// These are curated room moods. Auto follows the local clock, not a weather feed.
export function createOfficeWeather({menu,office,reducedMotion=()=>false,onChange=()=>{},onFrame=()=>{},canAnimate=()=>true}) {
  let clockNight=0,clockInitialized=false,mode='auto',state={cloud:0,rain:0,blue:0,night:0};
  let transition,demonstrating=false,demoIndex=0,hold=0,frame,lastTime,paintElapsed=0,rainTime=0,disposed=false;
  let previousReduced=Boolean(reducedMotion());
  const section=document.createElement('section');
  section.className='office-weather';section.setAttribute('aria-label','Suasana kantor');
  const label=document.createElement('label');label.htmlFor='office-weather-select';label.textContent='Suasana';
  const select=document.createElement('select');select.id='office-weather-select';select.dataset.weatherSelect='';
  for(const [value,text] of Object.entries(labels)){
    const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);
  }
  const button=document.createElement('button');button.type='button';button.dataset.weatherDemo='';button.textContent='Putar suasana';
  const description=document.createElement('p');description.className='weather-description';
  description.textContent='Pilihan suasana. Otomatis mengikuti waktu perangkat.';
  const status=document.createElement('p');status.className='weather-state';status.dataset.weatherStatus='';
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
  section.append(label,select,button,description,status);
  const container=menu.querySelector('.menu-content')||menu;
  const anchor=container.querySelector('.room-help');
  container.insertBefore(section,anchor||null);

  function targetFor(value){
    if(value==='cloudy')return {cloud:1,rain:0,blue:0,night:0};
    if(value==='rain')return {cloud:1,rain:1,blue:0,night:0};
    if(value==='blue')return {cloud:.45,rain:0,blue:1,night:.65};
    return {cloud:0,rain:0,blue:0,night:value==='auto'?clockNight:0};
  }
  function updateControls(){
    select.value=mode;
    button.disabled=Boolean(reducedMotion());
    button.title=button.disabled?'Pilih suasana langsung saat gerakan dikurangi':'';
    button.textContent=demonstrating?'Hentikan demo':'Putar suasana';
    button.setAttribute('aria-pressed',String(demonstrating));
    const text=demonstrating?'Demo suasana · '+labels[mode]:mode==='auto'?'Mengikuti waktu perangkat':'Suasana pilihan · '+labels[mode];
    if(status.textContent!==text)status.textContent=text;
    office.dataset.weatherMode=mode;
    office.dataset.weatherPhase=demonstrating?'demo':mode==='auto'?'auto':'manual';
    office.dataset.weatherTransition=String(Boolean(transition));
  }
  function emit(){onChange({...state});}
  function stopFrame(){if(frame!==undefined)cancelAnimationFrame(frame);frame=undefined;lastTime=undefined;}
  function active(){return Boolean(transition || demonstrating || (state.rain>.001 && !reducedMotion()));}
  function schedule(){
    if(disposed || frame!==undefined || document.hidden || !canAnimate() || !active())return;
    lastTime=performance.now();frame=requestAnimationFrame(tick);
  }
  function begin(value,duration=8000){
    const to=targetFor(value);mode=value;
    if(reducedMotion()){
      const changed=Object.keys(to).some(key=>Math.abs(to[key]-state[key])>.00001);
      transition=undefined;state=to;if(changed)emit();
    } else if(Object.keys(to).every(key=>Math.abs(to[key]-state[key])<.00001)){
      transition=undefined;state=to;
    } else transition={from:{...state},to,duration,elapsed:0};
    updateControls();schedule();
  }
  function nextDemo(){
    if(demoIndex>=demoSteps.length){demonstrating=false;hold=0;updateControls();return;}
    const step=demoSteps[demoIndex++];hold=step.hold;begin(step.mode,step.duration);
  }
  function tick(now){
    frame=undefined;
    if(disposed || document.hidden || !canAnimate()){lastTime=undefined;return;}
    const dt=Math.max(0,Math.min(80,now-(lastTime??now)));lastTime=now;paintElapsed+=dt;
    if(reducedMotion()){
      demonstrating=false;hold=0;
      if(transition){state={...transition.to};transition=undefined;emit();}
      updateControls();lastTime=undefined;return;
    }
    if(paintElapsed>=1000/30){
      const elapsed=paintElapsed;paintElapsed=0;
      let completed=false;
      if(transition){
        transition.elapsed=Math.min(transition.duration,transition.elapsed+elapsed);
        const t=transition.elapsed/transition.duration;
        const blend=t*t*t*(t*(t*6-15)+10);
        for(const key of ['cloud','rain','blue','night'])state[key]=transition.from[key]+(transition.to[key]-transition.from[key])*blend;
        if(t===1){state={...transition.to};transition=undefined;completed=true;}
        emit();
        if(completed)updateControls();
      } else if(demonstrating){
        hold=Math.max(0,hold-elapsed);
        if(hold===0)nextDemo();
      }
      if(state.rain>.001){rainTime+=elapsed/1000;onFrame(rainTime);}
    }
    if(active()){
      if(frame===undefined)frame=requestAnimationFrame(tick);
    } else lastTime=undefined;
  }
  function choose(){
    demonstrating=false;hold=0;stopFrame();paintElapsed=0;begin(select.value);
  }
  function play(){
    if(reducedMotion())return;
    stopFrame();paintElapsed=0;
    if(demonstrating){demonstrating=false;hold=0;begin(mode);return;}
    demonstrating=true;demoIndex=0;nextDemo();
    // Reveal the room while the explicitly labelled demonstration runs.
    if(menu.tagName==='DETAILS')menu.open=false;
  }
  function refresh(){
    if(disposed)return;
    const reduced=Boolean(reducedMotion());
    if(reduced!==previousReduced){
      previousReduced=reduced;
      if(reduced){
        demonstrating=false;hold=0;stopFrame();
        state=transition?{...transition.to}:targetFor(mode);transition=undefined;
        emit();onFrame(rainTime);updateControls();
      }
    }
    if(document.hidden || !canAnimate())stopFrame();else schedule();
  }
  function onVisibility(){
    stopFrame();paintElapsed=0;
    if(!document.hidden)refresh();
  }
  select.addEventListener('change',choose);button.addEventListener('click',play);
  document.addEventListener('visibilitychange',onVisibility);
  window.addEventListener('focus',refresh);
  updateControls();emit();
  return {
    setClockNight(value){
      clockNight=clamp(value);
      if(!clockInitialized){
        clockInitialized=true;
        if(mode==='auto' && !demonstrating){
          const changed=Math.abs(state.night-clockNight)>.00001;
          state.night=clockNight;if(changed)emit();
          return;
        }
      }
      if(mode!=='auto' || demonstrating)return;
      const next=targetFor('auto');
      if(transition && Math.abs(transition.to.night-next.night)<.00001)return;
      begin('auto');
    },
    refresh,
    getState:()=>({...state,mode,demo:demonstrating,transitioning:Boolean(transition)}),
    dispose(){
      disposed=true;stopFrame();section.remove();
      select.removeEventListener('change',choose);button.removeEventListener('click',play);
      document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('focus',refresh);
      delete office.dataset.weatherMode;delete office.dataset.weatherPhase;delete office.dataset.weatherTransition;
    }
  };
}
