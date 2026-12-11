function rectQuad(left,top,width,height){
  return [{x:left,y:top},{x:left+width,y:top},{x:left+width,y:top+height},{x:left,y:top+height}];
}

// Map the HTML page's four corners to the projected corners of the physical paper.
export function quadTransform(quad,width,height){
  const [a,b,c,d]=quad;
  const dx1=b.x-c.x,dx2=d.x-c.x,dx3=a.x-b.x+c.x-d.x;
  const dy1=b.y-c.y,dy2=d.y-c.y,dy3=a.y-b.y+c.y-d.y;
  const denominator=dx1*dy2-dx2*dy1;
  const p=Math.abs(denominator)<0.0001?0:(dx3*dy2-dx2*dy3)/denominator;
  const q=Math.abs(denominator)<0.0001?0:(dx1*dy3-dx3*dy1)/denominator;
  return 'matrix3d('+[(b.x-a.x+p*b.x)/width,(b.y-a.y+p*b.y)/width,0,p/width,(d.x-a.x+q*d.x)/height,(d.y-a.y+q*d.y)/height,0,q/height,0,0,1,0,a.x,a.y,0,1].join(',')+')';
}

export function createDocumentFlight(project,origin,returning=false){
  const sheet=document.createElement('div');sheet.className='transition-sheet';
  sheet.dataset.direction=returning?'in':'out';sheet.dataset.project=project.slug;sheet.setAttribute('aria-hidden','true');sheet.style.setProperty('--file-accent',project.fileAccent||project.accent);
  sheet.style.setProperty('--file-paper',project.paper||'#f5f1e8');sheet.style.setProperty('--file-ink',project.ink||'#272c29');
  const cover=document.createElement('div');cover.className='file-cover';
  const brand=document.createElement('span');brand.className='file-imprint';brand.textContent='THE ARICH RESEARCH';
  const title=document.createElement('h2');title.textContent=project.title;
  const figure=document.createElement('img');figure.src=project.figure;figure.alt='';figure.width=1000;figure.height=600;
  const measure=document.createElement('canvas').getContext('2d');
  measure.font='82px Georgia';
  const textWidth=measure.measureText(project.title).width;
  const fontSize=Math.min(82,82*896/Math.max(1,textWidth));
  measure.font=fontSize+'px Georgia';
  const metrics=measure.measureText(project.title);
  const ascent=metrics.fontBoundingBoxAscent??fontSize*.8;
  const descent=metrics.fontBoundingBoxDescent??fontSize*.2;
  title.style.fontSize=fontSize+'px';
  title.style.top=(190-(fontSize+ascent-descent)/2)+'px';
  cover.style.transform='scale('+innerWidth/1024+','+innerHeight/720+')';
  cover.append(brand,title,figure);sheet.append(cover);document.body.append(sheet);
  let animation,fast=false,cancelled=false;
  const ready=figure.decode().then(()=>{
    const scale=Math.min(896/figure.naturalWidth,425/figure.naturalHeight);
    figure.style.width=(figure.naturalWidth*scale)+'px';
    figure.style.height=(figure.naturalHeight*scale)+'px';
  }).catch(()=>{});

  function run(keyframes,options){if(cancelled)return Promise.resolve();animation=sheet.animate(keyframes,{fill:'forwards',...options,duration:fast?0:options.duration});return animation.finished;}
  const width=innerWidth,height=innerHeight;
  const full=quadTransform(rectQuad(0,0,width,height),width,height),small=quadTransform(origin,width,height);
  const w=Math.min(width*0.64,840),h=Math.min(height*0.68,w*0.78),left=(width-w)/2,top=(height-h)/2;
  const middle=quadTransform([{x:left-8,y:top+9},{x:left+w-8,y:top-9},{x:left+w+8,y:top+h-9},{x:left+8,y:top+h+9}],width,height);
  const frames=[{transform:small,boxShadow:'0 2px 4px #17201420',offset:0},{transform:middle,boxShadow:'0 24px 70px #17201445',offset:0.48},{transform:full,boxShadow:'0 0 0 #17201400',offset:1}];
  if(returning){sheet.style.transform=full;sheet.style.opacity='0';}else sheet.style.transform=small;
  return {
    element:sheet,
    async expand(){await ready;await run(frames,{duration:740,easing:'cubic-bezier(.45,0,.25,1)'});},
    async coverReader(){await ready;await run([{opacity:0},{opacity:1}],{duration:140,easing:'ease-out'});sheet.style.opacity='1';},
    async contract(){await run([...frames].reverse().map((frame)=>({...frame,offset:1-frame.offset})),{duration:680,easing:'cubic-bezier(.4,0,.35,1)'});},
    async revealReader(){await run([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'});},
    setOrigin(quad){frames[0].transform=quadTransform(quad,width,height);},
    finish(){fast=true;animation?.finish();},cancel(){cancelled=true;animation?.cancel();sheet.remove();},remove(){sheet.remove();}
  };
}
