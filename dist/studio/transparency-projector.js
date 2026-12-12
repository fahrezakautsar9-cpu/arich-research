import {quadTransform} from './document-flight.js?v=14';

export function createTransparencyProjector({
  onClose=async()=>{}, onChange=()=>{}, reducedMotion=()=>false, getOriginQuad=()=>null,
  tableOnly=()=>document.querySelector('#scene')?.hidden===true
}={}) {
  let styleReady;
  function readStyle() {
    if(styleReady)return styleReady;
    const stylesheet=document.createElement('link');
    stylesheet.rel='stylesheet';
    stylesheet.href=new URL('./transparency-projector.css?v=14',import.meta.url).href;
    styleReady=new Promise((resolve,reject)=>{
      stylesheet.addEventListener('load',resolve,{once:true});
      stylesheet.addEventListener('error',()=>{
        stylesheet.remove();styleReady=undefined;
        reject(new Error('Tampilan proyektor belum dapat dimuat.'));
      },{once:true});
    });
    document.head.append(stylesheet);
    return styleReady;
  }
  const dialog=document.createElement('dialog');
  dialog.className='transparency-projector';dialog.lang='id';dialog.tabIndex=-1;
  dialog.setAttribute('aria-labelledby','transparency-title');
  document.body.append(dialog);
  const colors=['#6a887a','#b96a53','#bc9b50'];
  const inkColors=['#486553','#8f4935','#796126'];
  const format=new Intl.NumberFormat('id-ID');
  const animations=new Set();
  let dataPromise,returnFocus,closing,revision=0,alignmentFrame,alignmentResolve,alignment=0,selected=1;
  const still=()=>reducedMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function animate(node,frames,options) {
    if(still())return;
    const animation=node.animate(frames,options);animations.add(animation);
    try{await animation.finished;}catch{}finally{animation.cancel();animations.delete(animation);}
  }
  function originTransform() {
    const quad=getOriginQuad();
    if(!quad || quad.length!==4)return null;
    const bounds=dialog.getBoundingClientRect();
    return quadTransform(quad.map(point=>({x:point.x-bounds.left,y:point.y-bounds.top})),bounds.width,bounds.height);
  }
  function stopAlignment() {
    cancelAnimationFrame(alignmentFrame);
    if(alignmentResolve){alignmentResolve();alignmentResolve=undefined;}
  }
  function setAlignment(value) {
    alignment=Math.max(0,Math.min(100,Number(value)));
    dialog.style.setProperty('--alignment',alignment/100);
    dialog.dataset.alignment=String(alignment);
    const slider=dialog.querySelector('[data-transparency-alignment]');
    if(slider){
      slider.value=String(alignment);
      slider.setAttribute('aria-valuetext',Math.round(alignment)+' persen sejajar');
    }
    const output=dialog.querySelector('.transparency-position');
    if(output)output.textContent=Math.round(alignment)+'% sejajar';
    onChange({labelIndex:selected,alignment});
  }
  function align() {
    stopAlignment();
    if(still()){setAlignment(100);return Promise.resolve();}
    const from=alignment,began=performance.now();
    return new Promise(resolve=>{
      alignmentResolve=resolve;
      function step(now) {
        const progress=Math.min(1,(now-began)/1050);
        const ease=progress*progress*progress*(progress*(progress*6-15)+10);
        setAlignment(from+(100-from)*ease);
        if(progress<1 && !document.hidden)alignmentFrame=requestAnimationFrame(step);
        else {setAlignment(100);stopAlignment();}
      }
      alignmentFrame=requestAnimationFrame(step);
    });
  }
  async function close() {
    if(closing)return closing;
    if(!dialog.open){revision+=1;return;}
    const pose=getComputedStyle(dialog).transform,opacity=getComputedStyle(dialog).opacity;
    revision+=1;stopAlignment();
    for(const animation of animations)animation.cancel();
    dialog.dataset.phase='closing';
    closing=(async()=>{
      const origin=originTransform();
      await animate(dialog,[{transform:pose,opacity},{transform:origin||'translateY(25px) scale(.96)',opacity:.15}],{
        duration:750,easing:'cubic-bezier(.4,0,.2,1)'
      });
      dialog.close();dialog.dataset.phase='closed';
      await onClose();
      if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    })().finally(()=>{closing=undefined;});
    return closing;
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  let backdropPress=false;
  function outside(event) {
    const bounds=dialog.getBoundingClientRect();
    return event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom;
  }
  dialog.addEventListener('pointerdown',event=>{backdropPress=event.target===dialog && outside(event);});
  dialog.addEventListener('click',event=>{if(event.target===dialog && backdropPress && outside(event))close();backdropPress=false;});
  function ribbon(start,thickness,end) {
    const bottom=start+thickness,topEnd=end-thickness/2,bottomEnd=end+thickness/2;
    return 'M180 '+start+' C310 '+start+' 340 '+topEnd+' 470 '+topEnd+
      ' L470 '+bottomEnd+' C340 '+bottomEnd+' 310 '+bottom+' 180 '+bottom+' Z';
  }
  async function open(trigger) {
    if(closing)await closing;
    if(dialog.open)return;
    const operation=++revision;returnFocus=trigger;
    dataPromise ||= fetch(new URL('./evidence-aggregates.json',import.meta.url)).then(response=>{
      if(!response.ok)throw new Error('Matriks label KarhutlaPulse belum dapat dimuat.');
      return response.json();
    }).catch(error=>{dataPromise=undefined;throw error;});
    const [data]=await Promise.all([dataPromise,readStyle()]);
    if(operation!==revision)return;
    const sample=data.karhutla;
    if(!sample?.matrix || sample.matrix.length!==3 || sample.matrix.some((row,index)=>
      row.length!==3 || row.some(value=>!Number.isFinite(value) || value<0) ||
      row.reduce((sum,value)=>sum+value,0)!==sample.initial[index]))throw new Error('Jumlah cabang label belum cocok dengan total awal.');
    dialog.dataset.tableOnly=String(still() || tableOnly());
    dialog.innerHTML=`<header class="transparency-heading"><div><p>KarhutlaPulse · Lembar transparansi</p><h2 id="transparency-title">Ikuti perjalanan satu label.</h2></div><button type="button" data-transparency-close aria-label="Kembalikan lembar ke buku">Tutup <span aria-hidden="true">×</span></button></header>
      <div class="transparency-selection" role="group" aria-label="Pilih label awal">${sample.labels.map((label,index)=>`<button type="button" data-transparency-label="${index}" aria-pressed="${index===1}" style="--label-color:${colors[index]}">${label}</button>`).join('')}</div>
      <section class="transparency-stage" aria-label="Dua lembar label"><div class="transparency-clip" aria-hidden="true"></div><div class="transparency-registration" aria-hidden="true"><i></i><i></i></div><div class="transparency-scroll"><svg class="transparency-flow" viewBox="0 0 700 400" role="img" aria-labelledby="transparency-chart-title"><title id="transparency-chart-title"></title><g data-transparency-ribbons></g><g data-transparency-captions></g></svg></div><div class="transparency-acetate" aria-hidden="true"><span>Label akhir</span><i></i></div><span class="transparency-sheet-name" aria-hidden="true">Label awal</span></section>
      <div class="transparency-controls"><label for="transparency-alignment">Geser lembar hingga tanda bertemu</label><div><input id="transparency-alignment" data-transparency-alignment type="range" min="0" max="100" step="1" value="0"><output class="transparency-position" for="transparency-alignment"></output><button type="button" data-transparency-align>Sejajarkan lembar</button></div></div>
      <p class="transparency-summary" role="status" aria-live="polite" aria-atomic="true"></p>
      <table class="transparency-table"><caption></caption><thead><tr><th scope="col">Label akhir</th><th scope="col">Entri</th><th scope="col">Dari label awal</th></tr></thead><tbody></tbody></table>
      <footer class="transparency-source"><p>Hasil pelabelan otomatis. Setiap cabang mengikuti entri yang sama dari label awal ke label akhir.</p><details><summary>Sumber dan cakupan</summary><p>28.285 entri arsip terpilih. Penanda kemungkinan sarkasme dicatat terpisah. Matriks perubahan label berasal dari ${sample.source}. Snapshot ${data.snapshot}.</p></details></footer>`;
    selected=1;
    function render(index) {
      stopAlignment();selected=index;setAlignment(still() || tableOnly()?100:0);
      const values=sample.matrix[index],total=sample.initial[index],label=sample.labels[index];
      dialog.dataset.label=String(index);
      dialog.querySelectorAll('[data-transparency-label]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.transparencyLabel)===index)));
      const percentages=values.map(value=>(value/total*100).toLocaleString('id-ID',{maximumFractionDigits:1})+'%');
      let sourceY=105;
      dialog.querySelector('[data-transparency-ribbons]').innerHTML=values.map((value,destination)=>{
        const thickness=value/total*190;
        const path=ribbon(sourceY,thickness,100+destination*100);sourceY+=thickness;
        return `<path d="${path}" fill="${colors[destination]}"><title>${format.format(value)} entri ke ${sample.labels[destination]}</title></path>`;
      }).join('');
      dialog.querySelector('[data-transparency-captions]').innerHTML=`<text x="24" y="190" class="transparency-start-label">${label}</text><text x="24" y="218" class="transparency-start-count">${format.format(total)}</text>`+
        values.map((value,destination)=>`<text x="492" y="${96+destination*100}" fill="${inkColors[destination]}">${sample.labels[destination]}</text><text class="transparency-end-count" x="492" y="${123+destination*100}">${format.format(value)} entri</text>`).join('');
      dialog.querySelector('#transparency-chart-title').textContent=format.format(total)+' entri awal '+label+'. '+values.map((value,destination)=>format.format(value)+' menjadi '+sample.labels[destination]).join(', ')+'.';
      dialog.querySelector('.transparency-table caption').textContent=format.format(total)+' entri berlabel awal '+label.toLowerCase();
      dialog.querySelector('.transparency-table tbody').innerHTML=values.map((value,destination)=>`<tr><th scope="row"><i style="background:${colors[destination]}" aria-hidden="true"></i>${sample.labels[destination]}</th><td>${format.format(value)}</td><td>${percentages[destination]}</td></tr>`).join('');
      dialog.querySelector('.transparency-summary').textContent='Dari '+format.format(total)+' entri awal '+label.toLowerCase()+', '+values.map((value,destination)=>format.format(value)+' berakhir '+sample.labels[destination].toLowerCase()).join(', ')+'.';
    }
    dialog.querySelectorAll('[data-transparency-label]').forEach(button=>button.addEventListener('click',()=>render(Number(button.dataset.transparencyLabel))));
    dialog.querySelector('[data-transparency-alignment]').addEventListener('input',event=>{stopAlignment();setAlignment(event.target.value);});
    const stage=dialog.querySelector('.transparency-stage');
    let drag;
    stage.addEventListener('pointerdown',event=>{
      if(!event.isPrimary || event.button!==0)return;
      stopAlignment();
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,alignment};
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointermove',event=>{
      if(!drag || drag.id!==event.pointerId)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(Math.abs(dx)<=6 || Math.abs(dx)<Math.abs(dy))return;
      event.preventDefault();
      setAlignment(drag.alignment+dx/stage.clientWidth*165);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,()=>{drag=undefined;});
    dialog.querySelector('[data-transparency-align]').addEventListener('click',align);
    dialog.querySelector('[data-transparency-close]').addEventListener('click',close);
    render(selected);
    dialog.showModal();dialog.scrollTop=0;dialog.dataset.phase='opening';dialog.focus({preventScroll:true});
    const origin=originTransform();
    await animate(dialog,[{transform:origin||'translateY(25px) scale(.96)',opacity:.2},{transform:'none',opacity:1}],{duration:900,easing:'cubic-bezier(.22,.7,.2,1)'});
    if(operation!==revision)return;
    dialog.dataset.phase='open';
    dialog.querySelector('[data-transparency-label="1"]').focus({preventScroll:true});
  }
  return {open,close,get isOpen(){return dialog.open;}};
}
