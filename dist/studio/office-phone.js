import {quadTransform} from './document-flight.js?v=20';

export function createOfficePhone({
  onClose=async()=>{}, onEvidence=()=>{}, onStudy=()=>{}, reducedMotion=()=>false, getOriginQuad=()=>null
}={}) {
  const dialog=document.createElement('dialog');
  dialog.className='office-phone';
  dialog.lang='id';
  dialog.tabIndex=-1;
  dialog.setAttribute('aria-labelledby','phone-question');
  document.body.append(dialog);
  const stylesheet=document.createElement('link');
  stylesheet.rel='stylesheet';
  stylesheet.href=new URL('./office-phone.css?v=20',import.meta.url).href;
  let styleReady;
  function readStyle(){
    if(stylesheet.sheet)return Promise.resolve();
    if(!styleReady){
      styleReady=new Promise((resolve,reject)=>{
        stylesheet.onload=resolve;
        stylesheet.onerror=()=>{styleReady=undefined;reject(new Error('Tampilan telepon belum dapat dimuat.'));};
        if(stylesheet.isConnected)stylesheet.remove();
        document.head.append(stylesheet);
      });
    }
    return styleReady;
  }
  const format=new Intl.NumberFormat('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2});
  const dateFormat=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  let dataPromise,returnFocus,closing,revision=0,group='4';
  const animations=new Set();
  function cancelAnimations(){
    animations.forEach(animation=>animation.cancel());
    animations.clear();
  }
  async function animate(frames,duration){
    if(reducedMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const animation=dialog.animate(frames,{duration,easing:'cubic-bezier(.22,.7,.2,1)'});
    animations.add(animation);
    try {await animation.finished;} catch {}
    finally {animation.cancel();animations.delete(animation);}
  }
  function originTransform(){
    const quad=getOriginQuad();
    if(!quad || quad.length!==4 || quad.some(point=>!Number.isFinite(point.x) || !Number.isFinite(point.y)))return null;
    const bounds=dialog.getBoundingClientRect();
    return quadTransform(quad.map(point=>({x:point.x-bounds.left,y:point.y-bounds.top})),bounds.width,bounds.height);
  }
  async function close(){
    if(closing)return closing;
    revision+=1;
    if(!dialog.open)return;
    const current=getComputedStyle(dialog);
    const pose=current.transform,opacity=current.opacity;
    cancelAnimations();
    dialog.dataset.phase='closing';
    closing=(async()=>{
      const origin=originTransform();
      await animate([{transform:pose,opacity},{transform:origin||'translateY(14px) scale(.98)',opacity:.15}],600);
      dialog.close();
      dialog.dataset.phase='closed';
      try {await onClose();}
      finally {if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
    })().finally(()=>{closing=undefined;});
    return closing;
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  let backdropPress=false;
  function outside(event){
    const box=dialog.getBoundingClientRect();
    return event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom;
  }
  dialog.addEventListener('pointerdown',event=>{backdropPress=event.target===dialog && outside(event);});
  dialog.addEventListener('pointercancel',()=>{backdropPress=false;});
  dialog.addEventListener('click',event=>{
    if(backdropPress && event.target===dialog && outside(event))close();
    backdropPress=false;
  });
  async function open(trigger,{slug='rupiah-index'}={}){
    if(closing)await closing;
    if(dialog.open)return;
    const operation=++revision;
    returnFocus=trigger;
    dataPromise ||= fetch(new URL('./evidence-aggregates.json',import.meta.url)).then(response=>{
      if(!response.ok)throw new Error('Catatan riset belum dapat dimuat.');
      return response.json();
    }).catch(error=>{dataPromise=undefined;throw error;});
    const [snapshot]=await Promise.all([dataPromise,readStyle()]);
    if(operation!==revision)return;
    const data=snapshot.rupiah;
    if(!Number.isFinite(data?.idr) || ['4','6'].some(key=>!Number.isFinite(data.groups?.[key]?.median))){
      throw new Error('Angka pembanding Rupiah belum lengkap.');
    }
    const start=data.history?.start;
    const end=data.history?.end||data.date;
    const period=start?dateFormat.format(new Date(start+'T00:00:00Z'))+'–'+dateFormat.format(new Date(end+'T00:00:00Z')):
      dateFormat.format(new Date(end+'T00:00:00Z'));
    const count=new Intl.NumberFormat('id-ID');
    const archive=snapshot.karhutla,profiles=snapshot.salifort;
    const corrected=archive.matrix.reduce((sum,row,index)=>sum+row.reduce((total,value,destination)=>total+(index===destination?0:value),0),0);
    const records=[
      {slug:'malam-gerah',title:'Malam Gerah',snapshot:'2026-12-14',source:'Malam Gerah V2 · hasil dan kontrak data · 14 Desember 2026',questions:[
        {question:'Apa yang dimaksud awal episode gerah?',answer:'Malam pertama dengan rerata THI delapan slot pukul 22.00–05.00 di atas P90 bulannya, setelah malam sebelumnya berada di atau di bawah ambangnya. Pengamatan sore pukul 16.00 WIB dipakai untuk mempelajari sinyal awalnya.',limit:'THI berasal dari pengamatan luar ruang di stasiun Soekarno–Hatta. Studi ini tidak mengukur kondisi kamar, kualitas tidur atau dampak kesehatan.',anchor:'metode'},
        {question:'Kenapa ada dua jalur hasil?',answer:'Aturan mutu utama menghasilkan 60 malam terverifikasi dengan satu awal episode. Analisis sensitivitas menerima tambahan laporan sumber 413 melalui pemeriksaan terpisah: 180 malam dengan 40 awal episode.',limit:'Jalur sensitivitas ditambahkan setelah masalah cakupan diketahui. Tanggal kedua jalur beririsan; jumlahnya tidak boleh ditambahkan.',anchor:'grafik'},
        {question:'Apakah V2 selalu menemukan lebih banyak kejadian?',answer:'Pada jatah 10% dalam analisis sensitivitas, V1 B dan V2 sama-sama menemukan 12 dari 40 awal episode melalui 18 pilihan. Skor probabilitas membaik, tetapi jumlah temuan pada jatah tersebut tetap sama.',limit:'Dengan 18 pilihan dan 40 kejadian, bukti masih terbatas. Hasil belum menetapkan model yang unggul untuk penggunaan operasional.',anchor:'batasan'}
      ]},
      {slug:'karhutla-pulse',title:'KarhutlaPulse',source:archive.source,questions:[
        {question:'Apa yang paling banyak ditemukan dalam arsip?',answer:'Label akhir netral diberikan pada '+count.format(archive.final[0])+' dari '+count.format(archive.denominator)+' entri. Label negatif berjumlah '+count.format(archive.final[1])+', dan positif '+count.format(archive.final[2])+'. Angka ini menjelaskan keluaran sistem pada arsip terpilih.',limit:'Komposisi arsip dan tahun pengamatan timpang. Distribusi label otomatis membatasi generalisasi ke percakapan publik secara keseluruhan.',anchor:'grafik'},
        {question:'Kenapa sarkasme ditampilkan terpisah?',answer:'Sistem memberi penanda kemungkinan sarkasme pada '+count.format(archive.sarcasmMarkers)+' entri. Penanda ini melekat pada entri yang juga memiliki label sentimen. Karena itu, total netral, negatif dan positif tetap '+count.format(archive.denominator)+'.',limit:'Sarkasme merupakan penanda otomatis. Akurasi terhadap penilaian manusia pada sampel representatif belum ditetapkan.',anchor:'grafik'},
        {question:'Seberapa banyak label berubah setelah aturan konteks?',answer:count.format(corrected)+' entri berpindah label antara tahap awal dan akhir. Untuk entri yang awalnya negatif, '+count.format(archive.matrix[1][0])+' berakhir netral, '+count.format(archive.matrix[1][1])+' tetap negatif, dan '+count.format(archive.matrix[1][2])+' berakhir positif.',limit:'Perubahan merangkum dampak aturan konteks, negasi dan petunjuk sarkasme. Penilaian benar atau salah masih memerlukan label acuan manusia.',anchor:'grafik'}
      ]},
      {slug:'salifort-motors',title:'Salifort Motors',source:profiles.source+' · metode terverifikasi pada catatan studi Salifort',questions:[
        {question:'Kenapa angka keluar berubah setelah deduplikasi?',answer:'Dari '+count.format(profiles.rows.raw)+' baris mentah, '+count.format(profiles.rows.removed)+' duplikat persis dikeluarkan dan tersisa '+count.format(profiles.rows.unique)+' baris unik. Proporsi profil berlabel keluar berubah dari '+format.format(profiles.exits.raw/profiles.rows.raw*100)+'% menjadi '+format.format(profiles.exits.unique/profiles.rows.unique*100)+'% karena komposisi baris yang dihitung berubah.',limit:'Dataset tidak memuat ID karyawan. Satuan audit adalah baris profil, sehingga jumlah orang unik memerlukan informasi tambahan.',anchor:'grafik'},
        {question:'Bagaimana ambang risiko 0,28 dipilih?',answer:'Duplikat dihapus sebelum pemisahan terstratifikasi 60% latih, 20% validasi dan 20% uji. Ambang 0,28 dipilih pada set validasi menurut skor F2. Pada 2.399 profil uji, model mencapai F2 0,9312 dan PR-AUC 0,9385.',limit:'Ambang mengikuti tujuan penilaian dan data studi kasus. Penggunaan pada organisasi lain memerlukan evaluasi data serta kebutuhan keputusan setempat.',anchor:'metode'},
        {question:'Apakah skor risiko membuktikan intervensi akan berhasil?',answer:'Skor model merangkum kemiripan profil dengan pola label keluar pada dataset ini. Untuk menilai keberhasilan intervensi, diperlukan pengukuran hasil sesudah tindakan dan rancangan evaluasi yang dapat menguji dampaknya.',limit:'Data studi kasus tidak memiliki ID orang atau tanggal observasi. Penghematan aktual dan kinerja pada perusahaan nyata belum dibuktikan oleh skor ini.',anchor:'batasan'}
      ]},
      {slug:'rupiah-index',title:'Rupiah Index',source:data.source,questions:[
        {question:'Kenapa selisihnya berubah padahal kursnya sama?',answer:'Perubahan USD/IDR tetap pada periode yang sama. Selisih dihitung dengan mengurangi perubahan IDR dengan median kelompok pembanding. Saat anggota kelompok berubah, mediannya ikut berubah.',limit:'Hasil mengikuti periode dan anggota kelompok pada snapshot. Perbandingan ini bersifat deskriptif.',benchmark:true,anchor:'grafik'},
        {question:'Apa arti USD/IDR yang naik?',answer:'USD/IDR menyatakan jumlah rupiah yang diperlukan untuk satu dolar AS. Kenaikan '+format.format(data.idr)+'% pada periode '+period+' berarti diperlukan lebih banyak rupiah untuk membeli jumlah dolar yang sama.',limit:'Perbandingan kurs ini tidak mengidentifikasi penyebab kebijakan, dampak pada tiap rumah tangga, atau arah kurs setelah snapshot.',anchor:'grafik'},
        {question:'Kenapa hanya memakai tanggal yang sama?',answer:'Perhitungan memakai '+count.format(data.history.observations)+' tanggal yang tersedia bagi seluruh seri. Setiap seri dibandingkan dengan kurs dasarnya pada awal periode, sehingga perubahan IDR dan median pembanding mengacu pada jendela pengamatan yang sama.',limit:'Hasil bergantung pada tanggal awal, tanggal akhir dan ketersediaan seri. Snapshot ini berakhir pada '+dateFormat.format(new Date(end+'T00:00:00Z'))+'.',anchor:'metode'}
      ]},
      {slug:'body-performance',title:'BodyPerformance',source:'Studi BodyPerformance · metode, tabel validasi dan berkas analisis R',questions:[
        {question:'Apa yang sebenarnya dihitung CCA?',answer:'CCA mencari kombinasi linear dari enam karakteristik tubuh dan empat tes performa yang saling berkorelasi. Variat U merangkum peubah tubuh dan variat V merangkum tes performa. Analisis memakai 13.367 observasi bersih.',limit:'Hubungan mengikuti peubah dan tes yang diukur pada dataset BodyPerformance. Desain potong lintang mendukung pembacaan asosiasi linear.',anchor:'metode'},
        {question:'Kenapa korelasi turun setelah pemusatan menurut gender?',answer:'Pada pasangan pertama, korelasi gabungan 0,8961 turun menjadi 0,7599 setelah tiap peubah dipusatkan terhadap rata-rata gender. Perbandingan ini memperlihatkan bahwa perbedaan antar-kelompok ikut membentuk hubungan pada data gabungan.',limit:'Pemusatan mengubah struktur yang dianalisis. Penjelasan sebab-akibat dan generalisasi ke kohort lain memerlukan rancangan serta data tambahan.',anchor:'rho-chart'},
        {question:'Seberapa stabil hasil analisisnya?',answer:'Pemeriksaan internal memakai validasi silang 10 lipatan dan 1.000 bootstrap. Pada pasangan pertama setelah pemusatan, korelasi 0,7599 memiliki interval bootstrap 95% sebesar 0,7524–0,7675. Rata-rata validasi silangnya 0,7590.',limit:'Validasi silang dan bootstrap memakai dataset yang sama. Generalisasi tetap memerlukan validasi pada kohort independen.',anchor:'metode'}
      ]}
    ];
    let active=records.find(record=>record.slug===slug)||records.find(record=>record.slug==='rupiah-index'),questionIndex=0;
    group='4';
    dialog.innerHTML=`<header class="phone-heading"><p>Transkrip riset</p><button type="button" data-phone-close>Letakkan gagang</button></header>
      <div class="phone-studies" role="group" aria-label="Pilih riset">${records.map(record=>`<button type="button" data-phone-study="${record.slug}">${record.title}</button>`).join('')}</div>
      <div class="phone-conversation"><nav class="phone-questions" aria-label="Pilih pertanyaan"></nav>
      <article class="phone-response" aria-live="polite" aria-atomic="true">
      <h2 id="phone-question"></h2><p class="phone-answer"></p>
      <div class="phone-benchmark">
        <div class="phone-groups" role="group" aria-label="Pilih kelompok pembanding"><button type="button" data-phone-group="4">4 mata uang ASEAN</button><button type="button" data-phone-group="6">6 mata uang Asia</button></div>
        <div class="phone-computation"><p class="phone-calculation"></p><p class="phone-detail"></p></div>
        <p class="phone-period"></p>
        <button type="button" class="phone-evidence" data-phone-evidence>Lihat perhitungannya</button>
      </div>
      <button type="button" class="phone-evidence" data-phone-study-link>Buka studi</button>
      <footer class="phone-source"><p class="phone-limit"></p><details><summary>Sumber dan cakupan</summary><p class="phone-source-detail"></p></details></footer>
      </article></div>`;
    dialog.querySelector('.phone-period').textContent=period;
    let answerRevision=0,responseAnimation;
    const response=dialog.querySelector('.phone-response');
    function stopResponseAnimation(){
      if(!responseAnimation)return;
      responseAnimation.cancel();animations.delete(responseAnimation);responseAnimation=undefined;
    }
    async function responseFade(from,to,duration){
      stopResponseAnimation();
      const animation=response.animate([{opacity:from},{opacity:to}],{duration,easing:'ease-in-out',fill:'forwards'});
      responseAnimation=animation;animations.add(animation);
      try {await animation.finished;}catch{}
    }
    async function answer(index,transition=true){
      const answerOperation=++answerRevision;
      const record=active;
      const selected=record.questions[index];
      questionIndex=index;
      dialog.querySelectorAll('[data-phone-question]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.phoneQuestion)===index)));
      const moving=transition && !reducedMotion() && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      const opacity=getComputedStyle(response).opacity;
      stopResponseAnimation();
      dialog.dataset.answerPhase='changing';
      response.setAttribute('aria-busy','true');response.inert=true;
      if(moving)await responseFade(opacity,0,150);
      if(answerOperation!==answerRevision || operation!==revision)return;
      dialog.dataset.study=record.slug;dialog.dataset.question=String(index);
      dialog.querySelector('#phone-question').textContent=selected.question;
      dialog.querySelector('.phone-answer').textContent=selected.answer;
      dialog.querySelector('.phone-limit').textContent=selected.limit;
      dialog.querySelector('.phone-source-detail').textContent=record.source+' · Catatan terverifikasi pada arsip penelitian. Snapshot bukti '+(record.snapshot||snapshot.snapshot)+'.';
      dialog.querySelector('.phone-benchmark').hidden=!selected.benchmark;
      dialog.querySelector('[data-phone-study-link]').hidden=Boolean(selected.benchmark);
      dialog.querySelector('[data-phone-study-link]').textContent='Buka studi '+record.title+' ↗';
      response.scrollTop=0;
      if(moving)await responseFade(0,1,240);
      if(answerOperation!==answerRevision || operation!==revision)return;
      stopResponseAnimation();
      response.inert=false;response.setAttribute('aria-busy','false');
      dialog.dataset.answerPhase='ready';
    }
    function chooseStudy(selected,transition=true){
      active=records.find(record=>record.slug===selected)||records.find(record=>record.slug==='rupiah-index');
      dialog.querySelectorAll('[data-phone-study]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.phoneStudy===active.slug)));
      const list=dialog.querySelector('.phone-questions');list.replaceChildren();
      active.questions.forEach((question,index)=>{
        const button=document.createElement('button');button.type='button';button.dataset.phoneQuestion=String(index);
        button.textContent=question.question;button.addEventListener('click',()=>answer(index));list.append(button);
      });
      answer(0,transition);
    }
    function render(selected){
      group=selected;
      const current=data.groups[group];
      const difference=data.idr-current.median;
      dialog.dataset.group=group;
      dialog.querySelectorAll('[data-phone-group]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.phoneGroup===group)));
      dialog.querySelector('.phone-calculation').textContent=format.format(data.idr)+'% − '+format.format(current.median)+'% = '+format.format(difference)+' poin persentase';
      dialog.querySelector('.phone-detail').textContent='Median '+current.name.toLowerCase()+' sebesar '+format.format(current.median)+'%. Perubahan USD/IDR tetap '+format.format(data.idr)+'%.';
    }
    dialog.querySelectorAll('[data-phone-group]').forEach(button=>button.addEventListener('click',()=>render(button.dataset.phoneGroup)));
    dialog.querySelectorAll('[data-phone-study]').forEach(button=>button.addEventListener('click',()=>chooseStudy(button.dataset.phoneStudy)));
    dialog.querySelector('[data-phone-close]').addEventListener('click',close);
    dialog.querySelector('[data-phone-evidence]').addEventListener('click',async()=>{
      if(closing)return;
      const selected=group;
      await close();
      await onEvidence(selected,'rupiah-index','grafik');
    });
    dialog.querySelector('[data-phone-study-link]').addEventListener('click',async()=>{
      if(closing)return;
      const selected=active,question=active.questions[questionIndex];
      await close();await onStudy(selected.slug,question.anchor);
    });
    render(group);
    chooseStudy(active.slug,false);
    dialog.showModal();
    dialog.scrollTop=0;
    dialog.dataset.phase='opening';
    dialog.focus({preventScroll:true});
    const origin=originTransform();
    await animate([{transform:origin||'translateY(14px) scale(.98)',opacity:.2},{transform:'none',opacity:1}],700);
    if(operation!==revision)return;
    dialog.dataset.phase='open';
    dialog.querySelector('[data-phone-close]').focus({preventScroll:true});
  }
  return {open,close,get isOpen(){return dialog.open;}};
}
