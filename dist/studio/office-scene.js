import {
  AmbientLight, CanvasTexture, DirectionalLight, GLTFLoader, Group, Mesh,
  MeshBasicMaterial, PlaneGeometry, Quaternion, Raycaster, ShadowMaterial,
  Vector2, Vector3, WebGLRenderer, SRGBColorSpace
} from './vendor/three-cabinet.min.js';

export async function createOfficeScene(host, projects, onSelect, onFailure, roomObjects={}) {
  const gltf=await new GLTFLoader().loadAsync(new URL('office-corner.glb?v=9',import.meta.url).href);
  const camera=gltf.cameras[0],scene=gltf.scene;
  if (!camera) throw new Error('Kamera ruang tidak tersedia.');
  scene.updateMatrixWorld(true);
  const referenceCamera=camera.clone();
  referenceCamera.aspect=16/9;
  referenceCamera.updateProjectionMatrix();
  referenceCamera.updateMatrixWorld(true);
  const hint=document.createElement('span');
  hint.id='drawer-hint';hint.className='drawer-hint';hint.hidden=true;host.append(hint);
  const drawerProjects=projects.filter((project,index)=>projects.findIndex(other=>other.drawer===project.drawer)===index);
  const cabinets=drawerProjects.map((project,index)=>{
    const drawer=scene.getObjectByName(project.drawer),body=scene.getObjectByName(project.body);
    if (!drawer || !body) throw new Error('Ekspor kabinet tidak lengkap.');
    const exportedFile=scene.getObjectByName('File'+project.drawer.slice(6));
    if (!exportedFile) throw new Error('Berkas kabinet tidak lengkap.');
    const members=projects.filter(item=>item.drawer===project.drawer).sort((a,b)=>a.slotIndex-b.slotIndex);
    const files=members.map((item,index)=>{
      const mesh=exportedFile.clone(true);
      mesh.position.copy(exportedFile.getWorldPosition(new Vector3()));
      mesh.quaternion.copy(exportedFile.getWorldQuaternion(new Quaternion()));
      mesh.scale.copy(exportedFile.getWorldScale(new Vector3()));
      mesh.traverse(part=>{
        if(!part.isMesh)return;
        const tint=material=>{
          if(!material.name.endsWith(' file cloth'))return material;
          const copy=material.clone();copy.color.set(item.accent);return copy;
        };
        part.material=Array.isArray(part.material)?part.material.map(tint):tint(part.material);
      });
      const folio=new Group();
      folio.position.set(project.cabinetX,0.622,-1.88);
      scene.add(folio);scene.add(mesh);
      folio.updateMatrixWorld(true);folio.attach(mesh);drawer.attach(folio);
      const scale=members.length===1?1:0.9/members.length+0.15;
      const offset=(index-(members.length-1)/2)*(0.54/members.length);
      const button=document.createElement('button');
      button.className='file-target';button.style.setProperty('--file-focus',item.ink||'#272c29');button.hidden=true;button.dataset.projectFile=item.slug;
      button.setAttribute('aria-label','Ambil berkas '+item.title);
      const text=document.createElement('span');text.textContent=item.title;button.append(text);
      button.addEventListener('click',()=>onSelect(item.slug,'file'));
      host.append(button);
      const file={project:item,folio,button,scale,hover:0,
        fileOrigin:new Vector3(project.cabinetX+offset,0.622,-1.88),
        fileRotation:folio.quaternion.clone()};
      button.addEventListener('pointerenter',()=>setFileHover(file));
      button.addEventListener('focus',()=>setFileHover(file));
      button.addEventListener('pointerleave',()=>{if(document.activeElement!==button)setFileHover(null);});
      button.addEventListener('blur',()=>setFileHover(null));
      return file;
    });
    exportedFile.removeFromParent();
    const button=document.createElement('button');button.className='drawer-target';
    button.setAttribute('aria-label','Buka laci '+(project.drawerTitle||project.title));button.dataset.projectDrawer=project.drawerSlug;
    const label=document.createElement('span');label.textContent=String(index+1).padStart(2,'0')+' · '+project.drawerTitle;
    button.append(label);host.append(button);
    const cabinet={project,drawer,body,files,button,selectedSlug:project.slug,closed:drawer.position.clone(),progress:0,fileProgress:0,hover:0};
    button.addEventListener('pointerenter',()=>setHover(cabinet));button.addEventListener('focus',()=>setHover(cabinet));
    button.addEventListener('pointerleave',()=>{if(document.activeElement!==button)setHover(null);});
    button.addEventListener('blur',()=>setHover(null));
    button.addEventListener('pointerdown',()=>{button.dataset.pressed='true';});
    for (const event of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(event,()=>{delete button.dataset.pressed;});
    button.addEventListener('click',()=>onSelect(project.drawerSlug,'drawer'));return cabinet;
  });
  const renderer=new WebGLRenderer({antialias:true,alpha:false});renderer.outputColorSpace=SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=2;renderer.domElement.setAttribute('aria-hidden','true');
  const anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
  cabinets.forEach((cabinet,index)=>{
    const label=document.createElement('canvas');label.width=768;label.height=96;
    const ink=label.getContext('2d');ink.fillStyle=cabinet.project.drawerPaper||'#ede9dc';ink.fillRect(0,0,768,96);
    ink.strokeStyle='#7c796b';ink.lineWidth=6;ink.strokeRect(3,3,762,90);
    ink.fillStyle=cabinet.project.drawerAccent||cabinet.project.accent;ink.fillRect(9,9,10,78);
    ink.fillStyle='#272c29';ink.font='36px sans-serif';
    ink.fillText(cabinet.project.drawerTitle||cabinet.project.title,35,62);
    const texture=new CanvasTexture(label);texture.colorSpace=SRGBColorSpace;texture.anisotropy=anisotropy;
    const plate=new Mesh(new PlaneGeometry(0.50,0.0625),new MeshBasicMaterial({map:texture}));
    cabinet.drawer.add(plate);
    plate.position.copy(cabinet.drawer.worldToLocal(new Vector3(cabinet.project.cabinetX,0.724,-1.663)));
  });
  const displayGain={Room:[1.12,1.10,1.09],Prints:[1.25,1.25,1.25],Floor:[1.74,2.02,2.39]};
  scene.traverse((object)=>{
    if (!object.isMesh) return;
    for (const material of Array.isArray(object.material)?object.material:[object.material]) {
      const name=material.name.replace(' baked daylight','');
      if(material.emissiveMap && displayGain[name]) material.emissive.setRGB(...displayGain[name]);
      for(const texture of [material.map,material.normalMap,material.roughnessMap,material.metalnessMap,material.emissiveMap]) if(texture)texture.anisotropy=anisotropy;
    }
  });
  for (const cabinet of cabinets) {
    cabinet.drawer.traverse(object=>{if(object.isMesh)object.castShadow=true;});
    for(const file of cabinet.files){
      const image=new Image();
      image.onload=()=>{
        if(disposed)return;
        const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=720;
        const ink=canvas.getContext('2d');
        ink.fillStyle=file.project.paper||'#f5f1e8';ink.fillRect(0,0,1024,720);
        ink.fillStyle=file.project.fileAccent||file.project.accent;ink.fillRect(64,55,896,5);
        ink.font='24px sans-serif';ink.fillText('THE ARICH RESEARCH',64,108);
        ink.fillStyle=file.project.ink||'#272c29';ink.font='82px Georgia';
        const titleWidth=ink.measureText(file.project.title).width;
        if(titleWidth>896)ink.font=(82*896/titleWidth)+'px Georgia';
        ink.fillText(file.project.title,64,190);
        const scale=Math.min(896/image.width,425/image.height);
        ink.fillStyle='#f5f1e8';ink.fillRect(64,225,image.width*scale,image.height*scale);
        ink.drawImage(image,64,225,image.width*scale,image.height*scale);
        const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.anisotropy=anisotropy;
        const face=new Mesh(new PlaneGeometry(0.39,0.27),new MeshBasicMaterial({map:texture}));
        face.rotation.x=-Math.PI/2;face.position.y=0.002;file.folio.add(face);draw();
      };
      image.src=file.project.figure;
    }
  }
  const light=new DirectionalLight(0xfff5e6,1.3);light.position.set(-3.8,2.7,0.2);light.target.position.set(-0.5,0.7,-1.8);light.castShadow=true;
  light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:0.1,far:20});light.shadow.bias=-0.0001;
  const shadow=new Mesh(new PlaneGeometry(6.8,8),new ShadowMaterial({opacity:0.13}));shadow.rotation.x=-Math.PI/2;shadow.position.y=0.002;shadow.receiveShadow=true;
  scene.add(light,light.target,shadow,new AmbientLight(0xfff7e8,1.35));
  const origin=camera.position.clone(),orientation=camera.quaternion.clone(),target=new Vector3(-0.45,1.15,-1.88);
  const turn=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI/2);
  let visible=false,interactive=true,disposed=false,reducedMotion=false,tween,frame,pointerStart,hovered,hoverFrame,entryFrame,entryResolve,entryTarget,entryRotation,pickingSlug,fileHoverFrame;
  function project(point,rect=host.getBoundingClientRect()){point.project(camera);return {x:rect.left+(point.x+1)*rect.width/2,y:rect.top+(1-point.y)*rect.height/2};}
  const roomMap=document.querySelector('#room-map');
  const wallPrints=projects.filter(project=>!project.embedded).map(project=>{
    const link=roomMap.querySelector('[data-object="print"][data-slug="'+project.slug+'"] polygon');
    const points=project.regions.print.map(([u,v])=>{
      const point=new Vector3(2*u-1,1-2*v,0.5).unproject(referenceCamera);
      const ray=point.sub(referenceCamera.position);
      return referenceCamera.position.clone().addScaledVector(ray,(-2.392-referenceCamera.position.z)/ray.z);
    });
    return {link,points};
  });
  for(const [kind,object] of Object.entries(roomObjects)){
    wallPrints.push({link:roomMap.querySelector('[data-object="'+kind+'"] polygon'),points:object.world.map(point=>new Vector3(...point))});
  }
  function updateTargets(){
    const rect=host.getBoundingClientRect();
    if(visible && rect.width && rect.height){
      roomMap.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
      roomMap.setAttribute('preserveAspectRatio','none');
      for(const {link,points} of wallPrints){
        link.setAttribute('points',points.map(point=>{
          const pos=project(point.clone(),rect);
          return (pos.x-rect.left)+','+(pos.y-rect.top);
        }).join(' '));
      }
    }
    for(const cabinet of cabinets){
      const bounds=cabinet.project.regions.drawer.map(([u,v])=>{
        const point=new Vector3(2*u-1,1-2*v,0.5).unproject(referenceCamera);
        const ray=point.sub(referenceCamera.position);
        return referenceCamera.position.clone().addScaledVector(ray,(-1.674-referenceCamera.position.z)/ray.z);
      }).map(point=>project(point.add(new Vector3(0,0,cabinet.progress*0.34+cabinet.hover*0.004)),rect));
      const xs=bounds.map(point=>point.x),ys=bounds.map(point=>point.y);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      const center={x:(left+right)/2,y:(top+bottom)/2};
      Object.assign(cabinet.button.style,{left:(center.x-rect.left)+'px',top:(center.y-rect.top)+'px',width:(right-left)+'px',height:(bottom-top)+'px',clipPath:'polygon('+bounds.map(point=>((point.x-left)/(right-left)*100)+'% '+((point.y-top)/(bottom-top)*100)+'%').join(',')+')'});
      cabinet.button.disabled=!interactive;
      for(const file of cabinet.files){
        file.button.hidden=!(visible && interactive && pickingSlug===cabinet.project.drawerSlug && cabinet.progress>.99);
        if(file.button.hidden)continue;
        const quad=fileQuad(file),xs=quad.map(p=>p.x),ys=quad.map(p=>p.y);
        const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
        Object.assign(file.button.style,{left:(left-rect.left)+'px',top:(top-rect.top)+'px',width:width+'px',height:height+'px',
          clipPath:'polygon('+quad.map(p=>((p.x-left)/width*100)+'% '+((p.y-top)/height*100)+'%').join(',')+')'});
      }
      if(hovered===cabinet)Object.assign(hint.style,{left:(center.x-rect.left)+'px',top:(center.y-rect.top-34)+'px'});
    }
  }
  function draw(){if(visible && !document.hidden && !disposed){scene.updateMatrixWorld(true);renderer.render(scene,camera);updateTargets();}}
  function apply(poses){
    const facing=camera.quaternion.clone().multiply(turn);
    cabinets.forEach((cabinet,index)=>{
      const [opening,lifting]=poses[index];cabinet.progress=opening;cabinet.fileProgress=lifting;
      cabinet.drawer.position.copy(cabinet.closed);cabinet.drawer.position.z+=opening*0.34+cabinet.hover*0.004;
      cabinet.drawer.updateMatrixWorld(true);
      for(const file of cabinet.files){
        const lift=file.project.slug===cabinet.selectedSlug?lifting:0;
        const turnProgress=Math.max(0,Math.min(1,(lift-.42)/.58));
        const turnEase=turnProgress*turnProgress*(3-2*turnProgress);
        const preview=file.hover*.006*(1-lift);
        const position=file.fileOrigin.clone().add(new Vector3(0,.42*lift+preview,opening*.34+cabinet.hover*.004+.14*turnEase));
        file.folio.position.copy(cabinet.drawer.worldToLocal(position));
        const facingLocal=cabinet.drawer.getWorldQuaternion(new Quaternion()).invert().multiply(facing);
        file.folio.quaternion.slerpQuaternions(file.fileRotation,facingLocal,turnEase);
        file.folio.scale.setScalar(file.scale+(1-file.scale)*turnEase);
      }
    });
    host.dataset.openSlug=cabinets.find((cabinet)=>cabinet.progress>0.99)?.project.drawerSlug||'';scene.updateMatrixWorld(true);
  }
  const poses=()=>cabinets.map((cabinet)=>[cabinet.progress,cabinet.fileProgress]);
  function finishEntry(){
    if(!entryResolve)return;
    cancelAnimationFrame(entryFrame);
    camera.position.copy(entryTarget);camera.quaternion.copy(entryRotation);
    const resolve=entryResolve;entryResolve=undefined;draw();resolve();
  }
  function moveCamera(position,rotation,immediate=false){
    finishEntry();
    entryTarget=position.clone();entryRotation=rotation.clone();
    if(immediate || reducedMotion || !visible || (camera.position.distanceTo(position)<.001 && camera.quaternion.angleTo(rotation)<.001)){
      camera.position.copy(position);camera.quaternion.copy(rotation);draw();return Promise.resolve();
    }
    const start=camera.position.clone(),startRotation=camera.quaternion.clone(),began=performance.now();
    return new Promise(resolve=>{
      entryResolve=resolve;
      function step(now){
        if(!entryResolve)return;
        const t=Math.min(1,(now-began)/650),ease=t*t*t*(t*(t*6-15)+10);
        camera.position.lerpVectors(start,position,ease);
        camera.quaternion.slerpQuaternions(startRotation,rotation,ease);draw();
        if(t<1 && !document.hidden)entryFrame=requestAnimationFrame(step);else finishEntry();
      }
      entryFrame=requestAnimationFrame(step);
    });
  }
  function enter(){
    if(reducedMotion || !visible)return Promise.resolve();
    camera.position.copy(origin).add(new Vector3(.10,.025,.22));
    return moveCamera(origin,orientation);
  }
  function fileFor(slug){
    return cabinets.flatMap(cabinet=>cabinet.files).find(file=>file.project.slug===slug);
  }
  function fileQuad(file){
    scene.updateMatrixWorld(true);
    return [[-.195,.002,-.135],[.195,.002,-.135],[.195,.002,.135],[-.195,.002,.135]]
      .map(point=>project(file.folio.localToWorld(new Vector3(...point))));
  }
  function finish(){finishEntry();cancelAnimationFrame(frame);frame=undefined;if(tween){const pending=tween;tween=undefined;apply(pending.to);pending.resolve();}draw();}
  function animate(to,duration,immediate){
    finish();
    if(to.every((pose,i)=>pose.every((value,j)=>Math.abs(value-poses()[i][j])<.00001))){apply(to);draw();return Promise.resolve();}
    if(immediate || reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches || !visible){apply(to);draw();return Promise.resolve();}
    return new Promise((resolve)=>{
      tween={from:poses(),to,start:performance.now(),resolve};
      function step(now){
        if(!tween)return;const elapsed=Math.min(1,(now-tween.start)/duration),eased=elapsed*elapsed*elapsed*(elapsed*(elapsed*6-15)+10);
        apply(tween.from.map((pose,i)=>pose.map((value,j)=>value+(tween.to[i][j]-value)*eased)));draw();
        if(elapsed<1 && !document.hidden)frame=requestAnimationFrame(step);else finish();
      }
      frame=requestAnimationFrame(step);
    });
  }
  function setFileHover(selected){
    if(!interactive || !visible || !pickingSlug)return;
    cancelAnimationFrame(fileHoverFrame);
    const files=cabinets.flatMap(cabinet=>cabinet.files);
    const from=files.map(file=>file.hover),began=performance.now();
    function step(now){
      const t=reducedMotion?1:Math.min(1,(now-began)/160),ease=t*t*(3-2*t);
      files.forEach((file,index)=>{file.hover=from[index]+((file===selected?1:0)-from[index])*ease;});
      apply(poses());draw();
      if(t<1)fileHoverFrame=requestAnimationFrame(step);
    }
    fileHoverFrame=requestAnimationFrame(step);
  }
  function setHover(cabinet){
    if(!interactive || !visible)return;hovered=cabinet;hint.hidden=!cabinet;
    if(cabinet)hint.textContent=cabinet.project.drawerTitle+' · Pilih map';
    cancelAnimationFrame(hoverFrame);const from=cabinets.map((item)=>item.hover),start=performance.now();
    function step(now){
      const t=reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/180);
      cabinets.forEach((item,i)=>{item.hover=from[i]+((item===hovered?1:0)-from[i])*(1-Math.pow(1-t,3));});apply(poses());draw();
      if(t<1)hoverFrame=requestAnimationFrame(step);
    }
    hoverFrame=requestAnimationFrame(step);
  }
  function setInteractive(value){
    if(!value)cancelAnimationFrame(fileHoverFrame);
    interactive=value;host.classList.toggle('is-interactive',value);
    if(!value){pointerStart=undefined;cancelAnimationFrame(hoverFrame);hovered=undefined;hint.hidden=true;cabinets.forEach((item)=>{item.hover=0;delete item.button.dataset.pressed;});apply(poses());}updateTargets();
  }
  function resize(){
    if(!visible)return;const {width,height}=host.getBoundingClientRect();if(width<1 || height<1)return;
    camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.max(1,Math.min(2,3840/width,2160/height)));renderer.setSize(width,height,false);draw();
  }
  const raycaster=new Raycaster();
  function hitDrawer(event){
    const rect=renderer.domElement.getBoundingClientRect();raycaster.setFromCamera(new Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),camera);
    const hits=cabinets.flatMap((cabinet)=>['body','drawer'].map((kind)=>({cabinet,kind,hit:raycaster.intersectObject(cabinet[kind],true)[0]})))
      .filter((item)=>item.hit).sort((a,b)=>a.hit.distance-b.hit.distance);
    return hits[0]?.kind==='drawer'?hits[0].cabinet:null;
  }
  function hitFile(event){
    const rect=renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),camera);
    const hit=raycaster.intersectObjects(scene.children,true)[0];
    if(!hit)return null;
    for(const cabinet of cabinets){
      if(cabinet.project.drawerSlug!==pickingSlug)continue;
      for(const file of cabinet.files){
        let node=hit.object;
        while(node){if(node===file.folio)return file;node=node.parent;}
      }
    }
    return null;
  }
  renderer.domElement.addEventListener('pointerdown',(event)=>{if(!interactive)return;finishEntry();pointerStart={x:event.clientX,y:event.clientY,camera:camera.position.clone()};if(event.pointerType!=='touch')renderer.domElement.setPointerCapture(event.pointerId);});
  renderer.domElement.addEventListener('pointermove',(event)=>{
    if(pickingSlug || !interactive || !visible || !pointerStart || event.pointerType==='touch' || Math.hypot(event.clientX-pointerStart.x,event.clientY-pointerStart.y)<=6)return;
    const dx=Math.max(-0.18,Math.min(0.18,pointerStart.camera.x-origin.x+(event.clientX-pointerStart.x)*0.001));
    const dy=Math.max(-0.10,Math.min(0.10,pointerStart.camera.y-origin.y-(event.clientY-pointerStart.y)*0.001));
    camera.position.copy(origin).add(new Vector3(dx,dy,0));camera.lookAt(target);draw();
  });
  renderer.domElement.addEventListener('pointerup',(event)=>{
    if(!pointerStart)return;const distance=Math.hypot(event.clientX-pointerStart.x,event.clientY-pointerStart.y);pointerStart=undefined;
    if(distance>6 || !interactive)return;
    if(pickingSlug){const file=hitFile(event);if(file)onSelect(file.project.slug,'file');return;}
    const cabinet=hitDrawer(event);if(cabinet)onSelect(cabinet.project.drawerSlug,'drawer');
  });
  for(const event of ['pointercancel','lostpointercapture'])renderer.domElement.addEventListener(event,()=>{pointerStart=undefined;});
  function dispose(){
    if(disposed)return;visible=false;finish();cancelAnimationFrame(hoverFrame);cancelAnimationFrame(fileHoverFrame);disposed=true;
    const textures=new Set(),materials=new Set();
    scene.traverse((object)=>{object.geometry?.dispose();for(const material of Array.isArray(object.material)?object.material:[object.material]){
      if(!material)continue;materials.add(material);for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
    }});
    textures.forEach((texture)=>texture.dispose());materials.forEach((material)=>material.dispose());light.shadow.map?.dispose();renderer.dispose();renderer.domElement.remove();
    cabinets.forEach(cabinet=>{cabinet.button.remove();cabinet.files.forEach(file=>file.button.remove());});hint.remove();
  }
  apply(poses());
  renderer.domElement.addEventListener('webglcontextlost',(event)=>{event.preventDefault();dispose();onFailure();});host.prepend(renderer.domElement);
  return {
    setVisible(value){visible=value;if(value)resize();else{finish();cancelAnimationFrame(hoverFrame);}},setInteractive,resize,finish,enter,
    setReducedMotion(value){reducedMotion=value;if(value)finish();},
    open(slug,immediate=false){
      cabinets.forEach(item=>{item.files.forEach(file=>{file.folio.visible=true;});if(item.files.some(file=>file.project.slug===slug))item.selectedSlug=slug;});
      return animate(cabinets.map(item=>[item.files.some(file=>file.project.slug===slug)?1:0,0]),570,immediate);
    },
    close(immediate=false){
      pickingSlug=undefined;cancelAnimationFrame(fileHoverFrame);cabinets.forEach(cabinet=>cabinet.files.forEach(file=>{file.hover=0;}));cabinets.forEach(item=>item.files.forEach(file=>{file.folio.visible=true;}));
      return animate(cabinets.map(()=>[0,0]),460,immediate);
    },
    async liftFile(slug,immediate=false){
      await animate(cabinets.map(item=>[item.progress,item.selectedSlug===slug?1:0]),650,immediate);
      cabinets.forEach(cabinet=>cabinet.files.forEach(file=>{file.hover=0;}));
      apply(poses());draw();
    },
    lowerFile(slug,immediate=false){return animate(cabinets.map(item=>[item.progress,item.selectedSlug===slug?0:item.fileProgress]),650,immediate);},
    setFileVisible(slug,value){const file=fileFor(slug);if(file){file.folio.visible=value;draw();}},
    setPicking(slug){pickingSlug=slug;if(!slug){cancelAnimationFrame(fileHoverFrame);}draw();},
    focusDrawer(slug,immediate=false){
      const item=cabinets.find(item=>item.files.some(file=>file.project.slug===slug));
      const pose=camera.clone();pose.position.set(item.project.cabinetX+.18,1.65,-.80);
      const target=new Vector3(item.project.cabinetX,.63,-1.55);
      pose.lookAt(target);pose.updateMatrixWorld(true);
      const rect=host.getBoundingClientRect();
      const xs=item.files.flatMap(file=>[-.195,.195].flatMap(x=>[-.135,.135].map(z=>{
        return new Vector3(file.fileOrigin.x+x*file.scale,file.fileOrigin.y+.002*file.scale,file.fileOrigin.z+.34+z*file.scale).project(pose).x;
      })));
      const projectedWidth=(Math.max(...xs)-Math.min(...xs))*rect.width/2;
      const factor=Math.max(1,projectedWidth/(Math.min(innerWidth,rect.width)*.86));
      const offset=pose.position.clone().sub(target);
      pose.position.copy(target).addScaledVector(offset,factor);pose.lookAt(target);
      return moveCamera(pose.position,pose.quaternion,immediate);
    },
    restoreCamera(immediate=false){return moveCamera(origin,orientation,immediate);},
    reset(){finish();camera.position.copy(origin);camera.quaternion.copy(orientation);apply(poses());draw();},
    getFileQuad(slug){return fileQuad(fileFor(slug));},

    dispose
  };
}
