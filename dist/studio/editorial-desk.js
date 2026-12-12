import {quadTransform} from './document-flight.js?v=13';

export function createEditorialDesk({onClose=async()=>{}, reducedMotion=()=>false, getOriginQuad=()=>null}={}) {
  const stylesheet=document.createElement('link');
  stylesheet.rel='stylesheet';
  stylesheet.href=new URL('./editorial-desk.css?v=13',import.meta.url).href;
  document.head.append(stylesheet);
  const styleReady=new Promise(resolve=>{
    stylesheet.addEventListener('load',resolve,{once:true});
    stylesheet.addEventListener('error',resolve,{once:true});
  });
  const dialog=document.createElement('dialog');
  dialog.className='editorial-desk';dialog.lang='id';
  dialog.setAttribute('aria-labelledby','editorial-title');
  document.body.append(dialog);
  let returnFocus, dataPromise, closing, revision=0;
  const animations=new Set();
  const still=()=>reducedMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function animate(node,frames,options) {
    if(still())return;
    const animation=node.animate(frames,options);animations.add(animation);
    try {await animation.finished;}catch {}finally {animation.cancel();animations.delete(animation);}
  }
  function originTransform() {
    const quad=getOriginQuad();if(!quad || quad.length!==4)return null;
    const bounds=dialog.getBoundingClientRect();
    return quadTransform(quad.map(point=>({x:point.x-bounds.left,y:point.y-bounds.top})),bounds.width,bounds.height);
  }
  function cancelAnimations(){for(const animation of animations)animation.cancel();animations.clear();}
  async function close() {
    if(closing)return closing;
    if(!dialog.open)return;
    ++revision;cancelAnimations();dialog.dataset.phase='closing';
    closing=(async()=>{
      const origin=originTransform();
      await animate(dialog,[{transform:'none',opacity:1},{transform:origin||'translateY(24px) scale(.97)',opacity:origin?.35:0}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'});
      dialog.close();dialog.dataset.phase='closed';
      await onClose();
      if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    })().finally(()=>{closing=undefined;});
    return closing;
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)close();}});
  async function open(trigger) {
    if(closing)await closing;
    if(dialog.open)return;
    const operation=++revision;
    returnFocus=trigger;
    dataPromise ||= fetch(new URL('./evidence-aggregates.json',import.meta.url)).then(response=>{
      if(!response.ok)throw new Error('Catatan deduplikasi belum dapat dimuat.');
      return response.json();
    }).catch(error=>{dataPromise=undefined;throw error;});
    const [data]=await Promise.all([dataPromise,styleReady]);
    if(operation!==revision)return;
    const rows=data.salifort.rows;
    if(rows.raw-rows.unique!==rows.removed)throw new Error('Hitungan deduplikasi belum cocok.');
    const format=new Intl.NumberFormat('id-ID');
    const removed=format.format(rows.removed);
    dialog.innerHTML=`<header class="editorial-heading"><div><p>Salifort Motors · Meja redaksi</p><h2 id="editorial-title">Periksa satu kalimat.</h2></div><button type="button" data-editorial-close aria-label="Tutup draf">Tutup <span aria-hidden="true">×</span></button></header>
      <div class="editorial-stack">
        <article class="editorial-proof" id="editorial-proof" hidden><h3>Catatan pemeriksaan</h3><dl><div><dt>Baris mentah</dt><dd>${format.format(rows.raw)}</dd></div><div><dt>Baris unik</dt><dd>${format.format(rows.unique)}</dd></div><div><dt>Duplikat persis dikeluarkan</dt><dd>${removed}</dd></div></dl><p>Deduplikasi memeriksa kecocokan seluruh kolom. Dataset studi kasus ini tidak memuat ID karyawan atau tanggal observasi.</p><p class="editorial-source">Sumber hitungan · ${data.salifort.source}</p></article>
        <article class="editorial-paper"><p class="editorial-imprint">Draf untuk diperiksa</p><p class="editorial-original">“${removed} <span class="editorial-unit">karyawan</span> terhitung dua kali.”</p><div class="editorial-revision" hidden><p class="editorial-margin">Revisi</p><p>“${removed} baris duplikat persis dikeluarkan.”</p></div><p class="editorial-explanation" hidden>Unit yang dihitung adalah baris profil. Jumlah individu unik memerlukan pengenal individu yang dapat diverifikasi.</p><button class="editorial-corner" type="button" aria-expanded="false" aria-controls="editorial-proof"><span>Lihat bukti</span><i aria-hidden="true"></i></button><span class="editorial-pencil" aria-hidden="true"></span></article>
      </div><div class="editorial-actions"><p>Pilih satuan yang didukung bukti.</p><div><button type="button" data-editorial-revise>Revisi kalimat</button><button type="button" data-editorial-keep>Pertahankan “karyawan”</button></div></div><p class="editorial-feedback" role="status" aria-live="polite"></p>`;
    const paper=dialog.querySelector('.editorial-paper');
    const proof=dialog.querySelector('.editorial-proof');
    const corner=dialog.querySelector('.editorial-corner');
    const feedback=dialog.querySelector('.editorial-feedback');
    let edited=false, proofReveal;
    function revealProof(){
      if(proofReveal)return proofReveal;
      if(!proof.hidden)return Promise.resolve();
      proof.hidden=false;corner.setAttribute('aria-expanded','true');dialog.dataset.evidence='visible';
      corner.querySelector('span').textContent='Bukti terbuka';
      const height=proof.getBoundingClientRect().height;
      const style=getComputedStyle(proof);
      proofReveal=Promise.all([
        animate(proof,[
          {height:'0px',paddingTop:'0px',paddingBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px',opacity:0},
          {height:height+'px',paddingTop:style.paddingTop,paddingBottom:style.paddingBottom,borderTopWidth:style.borderTopWidth,borderBottomWidth:style.borderBottomWidth,opacity:1}
        ],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'}),
        animate(paper,[{transform:'rotate(0deg)'},{transform:'rotate(-.5deg) translate(0,-2px)'},{transform:'rotate(0deg)'}],{duration:650,easing:'ease-in-out'}),
        animate(corner.querySelector('i'),[{width:'28px',height:'28px'},{width:'43px',height:'43px',offset:.45},{width:'28px',height:'28px'}],{duration:650,easing:'ease-in-out'})
      ]);
      return proofReveal;
    }
    corner.addEventListener('click',revealProof);
    dialog.querySelector('[data-editorial-close]').addEventListener('click',close);
    dialog.querySelector('[data-editorial-keep]').addEventListener('click',async()=>{
      await revealProof();
      feedback.textContent='Untuk menyebut jumlah karyawan unik, diperlukan ID karyawan yang konsisten dan aturan untuk menangani catatan berulang. Periksa catatan, lalu kamu bisa merevisi kalimat.';
    });
    dialog.querySelector('[data-editorial-revise]').addEventListener('click',async()=>{
      if(edited)return;edited=true;dialog.dataset.edited='true';
      dialog.querySelector('[data-editorial-revise]').disabled=true;
      await revealProof();if(operation!==revision)return;
      const unit=dialog.querySelector('.editorial-unit');
      unit.classList.add('is-corrected');
      dialog.querySelector('[data-editorial-keep]').disabled=true;
      const pencil=dialog.querySelector('.editorial-pencil');
      const wordBounds=unit.getBoundingClientRect(),paperBounds=paper.getBoundingClientRect();
      pencil.style.left=(wordBounds.left-paperBounds.left+20)+'px';
      pencil.style.top=(wordBounds.top-paperBounds.top+wordBounds.height*.52)+'px';
      pencil.style.transformOrigin='-20px 4px';pencil.classList.add('is-writing');
      await animate(pencil,[{transform:'translateX(0) rotate(-35deg)',opacity:1},{transform:'translateX('+wordBounds.width+'px) rotate(-35deg)',opacity:1}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'});
      if(operation!==revision)return;pencil.classList.remove('is-writing');
      const corrected=dialog.querySelector('.editorial-revision');corrected.hidden=false;
      dialog.querySelector('.editorial-explanation').hidden=false;
      await animate(corrected,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
      if(operation===revision)feedback.textContent='Kalimat direvisi. Yang dihitung adalah baris duplikat persis.';
    });
    delete dialog.dataset.edited;delete dialog.dataset.evidence;
    dialog.showModal();dialog.scrollTop=0;dialog.dataset.phase='opening';dialog.focus({preventScroll:true});
    const origin=originTransform();
    await animate(dialog,[{transform:origin||'translateY(28px) scale(.97)',opacity:.25},{transform:'none',opacity:1}],{duration:850,easing:'cubic-bezier(.22,.7,.2,1)'});
    if(operation!==revision)return;
    dialog.dataset.phase='open';corner.focus({preventScroll:true});
  }
  return {open,close,get isOpen(){return dialog.open;}};
}
