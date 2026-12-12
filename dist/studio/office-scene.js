import {
  AmbientLight, BoxGeometry, CanvasTexture, DirectionalLight, GLTFLoader, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Raycaster, ShadowMaterial,
  Vector2, Vector3, WebGLRenderer, SRGBColorSpace
} from './vendor/three-cabinet.min.js';
import {createOfficeDaylight} from './office-daylight.js?v=25';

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
      const folio=new Group();folio.name='ResearchFolio:'+item.slug;
      folio.position.set(project.cabinetX,0.622,-1.88);
      scene.add(folio);scene.add(mesh);
      folio.updateMatrixWorld(true);folio.attach(mesh);drawer.attach(folio);
      const scale=members.length===1?1:0.9/members.length+0.15;
      const offset=(index-(members.length-1)/2)*(0.54/members.length);
      const button=document.createElement('button');
      button.className='file-target';button.style.setProperty('--file-focus',item.ink||'#272c29');button.hidden=true;button.dataset.projectFile=item.slug;
      button.setAttribute('aria-label','Ambil berkas '+item.title);
      const text=document.createElement('span');text.textContent=item.title;button.append(text);
      button.addEventListener('click',()=>onSelect(item.slug,file.location==='desk'?'desk-file':'file'));
      host.append(button);
      const file={project:item,folio,button,scale,hover:0,location:'drawer',
        fileOrigin:new Vector3(project.cabinetX+offset,0.622,-1.88),
        fileRotation:folio.quaternion.clone()};
      return file;
    });
    exportedFile.removeFromParent();
    const button=document.createElement('button');button.className='drawer-target';
    button.setAttribute('aria-label','Buka laci '+(project.drawerTitle||project.title));button.dataset.projectDrawer=project.drawerSlug;
    const label=document.createElement('span');label.textContent=String(index+1).padStart(2,'0')+' · '+project.drawerTitle;
    button.append(label);host.append(button);
    const cabinet={project,drawer,body,files,button,selectedSlug:project.slug,closed:drawer.position.clone(),progress:0,fileProgress:0,hover:0};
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
  const daylight=await createOfficeDaylight(scene,renderer);
  host.dataset.gardenLoaded=String(daylight.imageLoaded);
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
  const monitorCanvas=document.createElement('canvas');
  monitorCanvas.width=1080;monitorCanvas.height=640;
  const monitorInk=monitorCanvas.getContext('2d');
  const monitorGradient=monitorInk.createLinearGradient(0,0,1080,640);
  monitorGradient.addColorStop(0,'#152b2a');monitorGradient.addColorStop(1,'#071413');
  monitorInk.fillStyle=monitorGradient;monitorInk.fillRect(0,0,1080,640);
  monitorInk.fillStyle='#cfb994';monitorInk.font='25px sans-serif';monitorInk.fillText('THE ARICH RESEARCH',66,83);
  monitorInk.fillStyle='#f1eadb';monitorInk.font='48px Georgia';monitorInk.fillText('Research workspace',66,158);
  monitorInk.fillStyle='#65847d';monitorInk.fillRect(66,191,948,2);
  projects.forEach((project,index)=>{
    const y=265+index*82;
    monitorInk.fillStyle=project.fileAccent||project.accent;monitorInk.fillRect(66,y-27,5,36);
    monitorInk.fillStyle='#e6e7db';monitorInk.font='32px Georgia';monitorInk.fillText(project.title,95,y);
    monitorInk.fillStyle='#284540';monitorInk.fillRect(95,y+22,919,1);
  });
  const monitorTexture=new CanvasTexture(monitorCanvas);monitorTexture.colorSpace=SRGBColorSpace;monitorTexture.anisotropy=anisotropy;
  const monitorMaterial=new MeshBasicMaterial({map:monitorTexture,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const poweredMonitor=new Mesh(new PlaneGeometry(.528,.312),monitorMaterial);
  poweredMonitor.name='Powered monitor display';poweredMonitor.position.set(2.1,1.17,-1.3075);poweredMonitor.visible=false;
  scene.add(poweredMonitor);
  const bookPageCanvas=document.createElement('canvas');bookPageCanvas.width=800;bookPageCanvas.height=1024;
  const pageInk=bookPageCanvas.getContext('2d');
  pageInk.fillStyle='#f0e7d6';pageInk.fillRect(0,0,800,1024);
  pageInk.fillStyle='#526558';pageInk.font='26px sans-serif';pageInk.fillText('THE ARICH RESEARCH',70,100);
  pageInk.fillStyle='#273a31';pageInk.font='52px Georgia';pageInk.fillText('Catatan metode',70,180);
  pageInk.strokeStyle='#b7ad98';pageInk.lineWidth=2;
  for(let y=300;y<930;y+=78){pageInk.beginPath();pageInk.moveTo(70,y);pageInk.lineTo(730,y);pageInk.stroke();}
  const bookPageTexture=new CanvasTexture(bookPageCanvas);bookPageTexture.colorSpace=SRGBColorSpace;bookPageTexture.anisotropy=anisotropy;
  const bookPage=new Mesh(new PlaneGeometry(.238,.304),new MeshStandardMaterial({map:bookPageTexture,roughness:.92}));
  bookPage.name='Notebook methods page';bookPage.rotation.x=-Math.PI/2;bookPage.position.set(1.55,.836,-.98);bookPage.receiveShadow=true;
  const bookHinge=new Group();bookHinge.name='Notebook cover hinge';bookHinge.position.set(1.425,.841,-.98);
  const bookCover=new Mesh(new BoxGeometry(.25,.005,.32),new MeshStandardMaterial({color:0x17372c,roughness:.9}));
  bookCover.name='Notebook hinged linen cover';bookCover.position.x=.125;bookCover.castShadow=true;bookCover.receiveShadow=true;
  bookHinge.add(bookCover);scene.add(bookPage,bookHinge);
  const acetateGroup=new Group();acetateGroup.name='Karhutla registration sheets';
  acetateGroup.visible=false;
  const acetateSheets=['LABEL AWAL','LABEL AKHIR'].map((title,index)=>{
    const canvas=document.createElement('canvas');canvas.width=800;canvas.height=1024;
    const ink=canvas.getContext('2d');
    ink.strokeStyle=index?'#a65039':'#426d65';ink.lineWidth=4;
    ink.strokeRect(26,26,748,972);
    ink.fillStyle=index?'#a65039':'#426d65';ink.font='28px sans-serif';
    ink.fillText(title,60,250+index*65);
    ink.lineWidth=3;
    for(const [x,y] of [[84,90],[716,930]]){
      ink.beginPath();ink.moveTo(x-20,y);ink.lineTo(x+20,y);
      ink.moveTo(x,y-20);ink.lineTo(x,y+20);ink.stroke();
    }
    const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.anisotropy=anisotropy;
    const sheet=new Mesh(new PlaneGeometry(.224,.286),new MeshBasicMaterial({map:texture,transparent:true,opacity:.8,depthWrite:false}));
    sheet.name=title;sheet.rotation.x=-Math.PI/2;sheet.position.set(1.55,.837+index*.0008,-.98);
    acetateGroup.add(sheet);return sheet;
  });
  scene.add(acetateGroup);
  const officePhone=new Group();officePhone.name='Rupiah desk telephone';officePhone.position.set(2.46,.80,-1.07);
  const phoneShell=new MeshStandardMaterial({color:0x243c34,roughness:.38,metalness:.08});
  const phoneKeyMaterial=new MeshStandardMaterial({color:0xe3dcc8,roughness:.48});
  const phoneRubber=new MeshStandardMaterial({color:0x171e1b,roughness:.86});
  const phoneTrim=new MeshStandardMaterial({color:0x8a8267,roughness:.4,metalness:.72});
  function phonePart(width,height,depth,material,radius=.009){
    const geometry=new BoxGeometry(width,height,depth,6,3,6);
    const position=geometry.attributes.position;
    for(let index=0;index<position.count;index++){
      const point=new Vector3().fromBufferAttribute(position,index);
      const inner=new Vector3(
        Math.max(-width/2+radius,Math.min(width/2-radius,point.x)),
        Math.max(-height/2+radius,Math.min(height/2-radius,point.y)),
        Math.max(-depth/2+radius,Math.min(depth/2-radius,point.z))
      );
      point.sub(inner).normalize().multiplyScalar(radius).add(inner);
      position.setXYZ(index,point.x,point.y,point.z);
    }
    geometry.computeVertexNormals();
    const part=new Mesh(geometry,material);part.castShadow=true;part.receiveShadow=true;return part;
  }
  const phoneFoot=phonePart(.226,.014,.25,phoneRubber,.006);
  phoneFoot.position.y=.009;officePhone.add(phoneFoot);
  const phoneSeam=phonePart(.243,.026,.266,phoneTrim,.011);
  phoneSeam.position.y=.024;officePhone.add(phoneSeam);
  const phoneBase=phonePart(.248,.038,.272,phoneShell,.014);
  const baseVertices=phoneBase.geometry.attributes.position;
  for(let index=0;index<baseVertices.count;index++){
    const top=(baseVertices.getY(index)+.019)/.038;
    baseVertices.setY(index,baseVertices.getY(index)+top*(.5-baseVertices.getZ(index)/.272)*.028);
  }
  phoneBase.geometry.computeVertexNormals();phoneBase.position.y=.036;officePhone.add(phoneBase);
  for(const x of [-.086,.086]){
    const cradle=phonePart(.043,.029,.058,phoneRubber,.009);
    cradle.position.set(x,.078,-.074);officePhone.add(cradle);
    const hook=phonePart(.008,.011,.014,phoneTrim,.003);
    hook.position.set(x,.097,-.054);officePhone.add(hook);
  }
  const phoneReceiver=new Group();phoneReceiver.name='Telephone receiver';phoneReceiver.position.set(0,.132,-.074);
  const receiverBar=phonePart(.19,.03,.047,phoneShell,.012);
  const gripVertices=receiverBar.geometry.attributes.position;
  for(let index=0;index<gripVertices.count;index++){
    const x=gripVertices.getX(index)/.11;
    gripVertices.setY(index,gripVertices.getY(index)+.012*(1-x*x));
  }
  receiverBar.geometry.computeVertexNormals();phoneReceiver.add(receiverBar);
  for(const x of [-.095,.095]){
    const earpiece=phonePart(.069,.044,.082,phoneShell,.017);
    earpiece.position.set(x,-.009,.005);phoneReceiver.add(earpiece);
    const cushion=phonePart(.051,.005,.061,phoneRubber,.002);
    cushion.position.set(x,-.033,.006);phoneReceiver.add(cushion);
  }
  officePhone.add(phoneReceiver);
  const phoneKeypad=new Group();phoneKeypad.position.set(0,.0705,.037);phoneKeypad.rotation.x=.102;
  const keypadRecess=phonePart(.136,.005,.145,phoneRubber,.002);
  keypadRecess.position.y=-.001;phoneKeypad.add(keypadRecess);
  for(let row=0;row<4;row++){
    for(let column=0;column<3;column++){
      const key=phonePart(.026,.006,.022,phoneKeyMaterial,.002);
      key.position.set((column-1)*.038,.004,-.044+row*.029);phoneKeypad.add(key);
    }
  }
  const phoneDialCanvas=document.createElement('canvas');phoneDialCanvas.width=300;phoneDialCanvas.height=400;
  const dialInk=phoneDialCanvas.getContext('2d');dialInk.fillStyle='#36443b';dialInk.font='42px sans-serif';dialInk.textAlign='center';
  ['1','2','3','4','5','6','7','8','9','*','0','#'].forEach((label,index)=>{
    dialInk.fillText(label,38+(index%3)*112,54+Math.floor(index/3)*106);
  });
  const phoneDialTexture=new CanvasTexture(phoneDialCanvas);phoneDialTexture.colorSpace=SRGBColorSpace;phoneDialTexture.anisotropy=anisotropy;
  const phoneDial=new Mesh(new PlaneGeometry(.102,.109),new MeshBasicMaterial({map:phoneDialTexture,transparent:true,depthWrite:false}));
  phoneDial.rotation.x=-Math.PI/2;phoneDial.position.set(0,.0075,-.0005);phoneKeypad.add(phoneDial);
  officePhone.add(phoneKeypad);
  const phonePlateCanvas=document.createElement('canvas');phonePlateCanvas.width=512;phonePlateCanvas.height=80;
  const plateInk=phonePlateCanvas.getContext('2d');plateInk.fillStyle='#b6b096';plateInk.font='25px sans-serif';
  plateInk.textAlign='center';plateInk.fillText('THE ARICH RESEARCH',256,48);
  const phonePlateTexture=new CanvasTexture(phonePlateCanvas);phonePlateTexture.colorSpace=SRGBColorSpace;
  const phonePlate=new Mesh(new PlaneGeometry(.13,.02),new MeshBasicMaterial({map:phonePlateTexture,transparent:true,depthWrite:false}));
  phonePlate.rotation.x=-Math.PI/2+.102;phonePlate.position.set(0,.079,-.047);officePhone.add(phonePlate);
  const cordGeometry=new BoxGeometry(.0026,1,.0026,1,144,1);
  const cordOriginal=cordGeometry.attributes.position.array.slice();
  const phoneCord=new Mesh(cordGeometry,phoneRubber);phoneCord.name='Coiled telephone cord';officePhone.add(phoneCord);
  const cordPoint=new Vector3(),cordTangent=new Vector3(),cordNormal=new Vector3(),cordBinormal=new Vector3();
  const cordUp=new Vector3(0,1,0);
  function updatePhoneCord(value){
    const vertices=cordGeometry.attributes.position;
    const endY=.128+value*.145,endZ=-.074+value*.045,controlY=-.045+value*.035;
    for(let index=0;index<vertices.count;index++){
      const t=cordOriginal[index*3+1]+.5,s=1-t;
      cordPoint.set(s*s*-.126+2*s*t*-.21+t*t*-.129,
        s*s*.032+2*s*t*controlY+t*t*endY,
        s*s*-.018+2*s*t*.048+t*t*endZ);
      cordTangent.set(2*s*(-.21+.126)+2*t*(-.129+.21),
        2*s*(controlY-.032)+2*t*(endY-controlY),
        2*s*(.048+.018)+2*t*(endZ-.048)).normalize();
      cordNormal.crossVectors(cordTangent,cordUp).normalize();
      cordBinormal.crossVectors(cordTangent,cordNormal).normalize();
      const radius=.006*Math.min(1,t*6)*Math.min(1,(1-t)*6);
      const angle=t*Math.PI*24;
      cordPoint.addScaledVector(cordNormal,Math.cos(angle)*radius+cordOriginal[index*3]);
      cordPoint.addScaledVector(cordBinormal,Math.sin(angle)*radius+cordOriginal[index*3+2]);
      vertices.setXYZ(index,cordPoint.x,cordPoint.y,cordPoint.z);
    }
    vertices.needsUpdate=true;cordGeometry.computeVertexNormals();
  }
  updatePhoneCord(0);
  const phoneShadowCanvas=document.createElement('canvas');phoneShadowCanvas.width=128;phoneShadowCanvas.height=128;
  const shadowInk=phoneShadowCanvas.getContext('2d');
  const shadowGradient=shadowInk.createRadialGradient(64,64,20,64,64,64);
  shadowGradient.addColorStop(0,'rgba(17,21,16,.32)');shadowGradient.addColorStop(.68,'rgba(17,21,16,.17)');
  shadowGradient.addColorStop(1,'rgba(17,21,16,0)');shadowInk.fillStyle=shadowGradient;shadowInk.fillRect(0,0,128,128);
  const phoneContactShadow=new Mesh(new PlaneGeometry(.31,.34),new MeshBasicMaterial({map:new CanvasTexture(phoneShadowCanvas),transparent:true,depthWrite:false}));
  phoneContactShadow.rotation.x=-Math.PI/2;phoneContactShadow.position.y=.001;officePhone.add(phoneContactShadow);
  scene.add(officePhone);
  const phoneTarget=document.createElement('button');
  phoneTarget.type='button';phoneTarget.className='phone-target';phoneTarget.dataset.object='phone';
  phoneTarget.setAttribute('aria-label','Angkat telepon untuk pertanyaan riset');
  Object.assign(phoneTarget.style,{position:'absolute',padding:'0',border:'0',background:'transparent',cursor:'pointer',zIndex:'3'});
  phoneTarget.addEventListener('click',()=>{if(interactive)onSelect('rupiah-index','phone');});
  host.append(phoneTarget);
  let phoneLift=0,phoneTween,phoneFrame;
  let transparencyProjection;
  const light=new DirectionalLight(0xfff5e6,1.3);light.position.set(-3.8,2.7,0.2);light.target.position.set(-0.5,0.7,-1.8);light.castShadow=true;
  light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:0.1,far:20});light.shadow.bias=-0.0001;
  const shadow=new Mesh(new PlaneGeometry(6.8,8),new ShadowMaterial({opacity:0.13}));shadow.rotation.x=-Math.PI/2;shadow.position.y=0.002;shadow.receiveShadow=true;
  scene.add(light,light.target,shadow,new AmbientLight(0xfff7e8,1.35));
  const origin=camera.position.clone(),orientation=camera.quaternion.clone(),target=new Vector3(-0.45,1.15,-1.88);
  const turn=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI/2);
  let visible=false,interactive=true,disposed=false,reducedMotion=false,tween,frame,pointerStart,hovered,hoverFrame,entryFrame,entryResolve,entryTarget,entryRotation,pickingSlug,fileHoverFrame;
  let transfer,transferFrame;
  let roomFocusPose,touchPanOrigin,touchZoom;
  let monitorTween,monitorFrame;
  let monitorPower=0;
  let bookOpen=0,bookTween,bookFrame,settleTimer,settleResolve;
  let roomObjectFast=false;
  host.dataset.bookOpen='0';
  const deskPosition=new Vector3(1.7925,.813,-.99);
  const deskRotation=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),Math.PI/2);
  const deskShadow=new Mesh(new PlaneGeometry(.24,.34),new ShadowMaterial({opacity:.22}));
  deskShadow.rotation.x=-Math.PI/2;deskShadow.position.set(1.7925,.7985,-.99);deskShadow.receiveShadow=true;
  scene.add(deskShadow);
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
    phoneTarget.hidden=!(visible && interactive);
    if(!phoneTarget.hidden){
      const quad=getRoomObjectQuad('phone');
      const xs=quad.map(point=>point.x),ys=quad.map(point=>point.y);
      const left=Math.min(...xs),top=Math.min(...ys);
      const width=Math.max(...xs)-left,height=Math.max(...ys)-top;
      Object.assign(phoneTarget.style,{left:(left-rect.left)+'px',top:(top-rect.top)+'px',width:width+'px',height:height+'px',
        clipPath:'polygon('+quad.map(point=>((point.x-left)/width*100)+'% '+((point.y-top)/height*100)+'%').join(',')+')'});
    }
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
      }).map(point=>project(point.add(new Vector3(0,0,cabinet.progress*0.34)),rect));
      const xs=bounds.map(point=>point.x),ys=bounds.map(point=>point.y);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      const center={x:(left+right)/2,y:(top+bottom)/2};
      Object.assign(cabinet.button.style,{left:(center.x-rect.left)+'px',top:(center.y-rect.top)+'px',width:(right-left)+'px',height:(bottom-top)+'px',clipPath:'polygon('+bounds.map(point=>((point.x-left)/(right-left)*100)+'% '+((point.y-top)/(bottom-top)*100)+'%').join(',')+')'});
      cabinet.button.disabled=!interactive;
      for(const file of cabinet.files){
        const onDesk=file.location==='desk';
        file.button.dataset.parked=String(onDesk);
        file.button.setAttribute('aria-label',onDesk?'Baca berkas '+file.project.title+' di meja':'Ambil berkas '+file.project.title);
        file.button.hidden=!(visible && interactive && file.folio.visible && (onDesk || (file.location==='drawer' && pickingSlug===cabinet.project.drawerSlug && cabinet.progress>.99)));
        if(file.button.hidden)continue;
        const lift=file.project.slug===cabinet.selectedSlug?cabinet.fileProgress:0;
        const hoverOffset=onDesk?new Vector3():new Vector3(0,file.hover*.006*(1-lift),cabinet.hover*.004);
        const quad=fileQuad(file,hoverOffset),xs=quad.map(p=>p.x),ys=quad.map(p=>p.y);
        const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
        Object.assign(file.button.style,{left:(left-rect.left)+'px',top:(top-rect.top)+'px',width:width+'px',height:height+'px',
          clipPath:'polygon('+quad.map(p=>((p.x-left)/width*100)+'% '+((p.y-top)/height*100)+'%').join(',')+')'});
      }
      if(hovered===cabinet)Object.assign(hint.style,{left:(center.x-rect.left)+'px',top:(center.y-rect.top-34)+'px'});
    }
  }
  function draw(){if(visible && !document.hidden && !disposed){host.dataset.touchZoom=String(camera.zoom);scene.updateMatrixWorld(true);renderer.render(scene,camera);updateTargets();}}
  function apply(poses){
    const facing=camera.quaternion.clone().multiply(turn);
    cabinets.forEach((cabinet,index)=>{
      const [opening,lifting]=poses[index];cabinet.progress=opening;cabinet.fileProgress=lifting;
      cabinet.drawer.position.copy(cabinet.closed);cabinet.drawer.position.z+=opening*0.34+cabinet.hover*0.004;
      cabinet.drawer.updateMatrixWorld(true);
      for(const file of cabinet.files){
        if(file.location!=='drawer')continue;
        const lift=file.project.slug===cabinet.selectedSlug?lifting:0;
        const turnProgress=Math.max(0,Math.min(1,(lift-.42)/.58));
        const turnEase=turnProgress*turnProgress*(3-2*turnProgress);
        const preview=file.hover*.006*(1-lift);
        const position=file.fileOrigin.clone().add(new Vector3(0,.42*lift+preview,opening*.34+cabinet.hover*.004+.14*turnEase));
        file.folio.position.copy(cabinet.drawer.worldToLocal(position));
        const facingLocal=cabinet.drawer.getWorldQuaternion(new Quaternion()).invert().multiply(facing);
        file.folio.quaternion.slerpQuaternions(file.fileRotation,facingLocal,turnEase);
        file.folio.scale.setScalar(file.scale+((file.carryScale??1)-file.scale)*turnEase);
      }
    });
    host.dataset.openSlug=cabinets.find((cabinet)=>cabinet.progress>0.99)?.project.drawerSlug||'';scene.updateMatrixWorld(true);
  }
  const poses=()=>cabinets.map((cabinet)=>[cabinet.progress,cabinet.fileProgress]);
  function finishEntry(){
    if(!entryResolve)return;
    cancelAnimationFrame(entryFrame);
    camera.position.copy(entryTarget);camera.quaternion.copy(entryRotation);camera.zoom=1;camera.updateProjectionMatrix();
    const resolve=entryResolve;entryResolve=undefined;draw();resolve();
  }
  function moveCamera(position,rotation,immediate=false,duration=650){
    finishEntry();
    entryTarget=position.clone();entryRotation=rotation.clone();
    if(immediate || reducedMotion || !visible || (camera.position.distanceTo(position)<.001 && camera.quaternion.angleTo(rotation)<.001 && Math.abs(camera.zoom-1)<.001)){
      camera.position.copy(position);camera.quaternion.copy(rotation);camera.zoom=1;camera.updateProjectionMatrix();draw();return Promise.resolve();
    }
    const start=camera.position.clone(),startRotation=camera.quaternion.clone(),startZoom=camera.zoom,began=performance.now();
    return new Promise(resolve=>{
      entryResolve=resolve;
      function step(now){
        if(!entryResolve)return;
        const t=Math.min(1,(now-began)/duration),ease=t*t*t*(t*(t*6-15)+10);
        camera.position.lerpVectors(start,position,ease);
        camera.quaternion.slerpQuaternions(startRotation,rotation,ease);camera.zoom=startZoom+(1-startZoom)*ease;camera.updateProjectionMatrix();draw();
        if(t<1 && !document.hidden)entryFrame=requestAnimationFrame(step);else finishEntry();
      }
      entryFrame=requestAnimationFrame(step);
    });
  }
  function finishMonitorPower(){
    if(!monitorTween)return;
    cancelAnimationFrame(monitorFrame);
    const pending=monitorTween;monitorTween=undefined;
    monitorPower=pending.to;monitorMaterial.opacity=monitorPower;poweredMonitor.visible=monitorPower>0;
    host.dataset.monitorPower=String(monitorPower);pending.resolve();draw();
  }
  function setMonitorPower(value,immediate=false){
    finishMonitorPower();
    const to=value?1:0;
    if(immediate || reducedMotion || !visible || document.hidden || Math.abs(to-monitorPower)<.001){
      monitorPower=to;monitorMaterial.opacity=to;poweredMonitor.visible=to>0;host.dataset.monitorPower=String(to);draw();return Promise.resolve();
    }
    const from=monitorPower,began=performance.now();poweredMonitor.visible=true;
    return new Promise(resolve=>{
      monitorTween={to,resolve};
      function step(now){
        if(!monitorTween)return;
        const t=Math.min(1,(now-began)/220),ease=t*t*(3-2*t);
        monitorPower=from+(to-from)*ease;monitorMaterial.opacity=monitorPower;host.dataset.monitorPower=String(monitorPower);draw();
        if(t<1 && !document.hidden)monitorFrame=requestAnimationFrame(step);else finishMonitorPower();
      }
      monitorFrame=requestAnimationFrame(step);
    });
  }
  function applyBookOpen(value){
    bookOpen=value;bookHinge.rotation.z=value*Math.PI*150/180;host.dataset.bookOpen=String(value);
    acetateGroup.visible=Boolean(transparencyProjection) && value>.05;
    acetateSheets.forEach(sheet=>{sheet.material.opacity=.8*value;});
  }
  function finishBookOpen(){
    if(!bookTween)return;
    cancelAnimationFrame(bookFrame);const pending=bookTween;bookTween=undefined;
    applyBookOpen(pending.to);pending.resolve();draw();
  }
  function setBookOpen(value,immediate=false){
    finishBookOpen();const to=value?1:0;
    if(immediate || reducedMotion || !visible || document.hidden || Math.abs(to-bookOpen)<.001){applyBookOpen(to);draw();return Promise.resolve();}
    const from=bookOpen,began=performance.now();
    return new Promise(resolve=>{
      bookTween={to,resolve};
      function step(now){
        if(!bookTween)return;
        const t=Math.min(1,(now-began)/650),ease=t*t*t*(t*(t*6-15)+10);
        applyBookOpen(from+(to-from)*ease);draw();
        if(t<1 && !document.hidden)bookFrame=requestAnimationFrame(step);else finishBookOpen();
      }
      bookFrame=requestAnimationFrame(step);
    });
  }
  function finishSettle(){
    clearTimeout(settleTimer);const resolve=settleResolve;settleResolve=undefined;resolve?.();
  }
  function settleRoomObject(immediate){
    finishSettle();
    if(immediate || roomObjectFast || reducedMotion || !visible || document.hidden)return Promise.resolve();
    return new Promise(resolve=>{settleResolve=resolve;settleTimer=setTimeout(finishSettle,120);});
  }
  function getRoomObjectQuad(kind){
    scene.updateMatrixWorld(true);
    if(kind==='phone')return [[-.12,.055,-.125],[.12,.055,-.125],[.12,.055,.125],[-.12,.055,.125]]
      .map(point=>project(officePhone.localToWorld(new Vector3(...point))));
    if(kind==='monitor')return [[-.264,.156,0],[.264,.156,0],[.264,-.156,0],[-.264,-.156,0]]
      .map(point=>project(poweredMonitor.localToWorld(new Vector3(...point))));
    if(kind==='methods' || kind==='projector')return [[-.119,.152,0],[.119,.152,0],[.119,-.152,0],[-.119,-.152,0]]
      .map(point=>project(bookPage.localToWorld(new Vector3(...point))));
    return null;
  }
  function fitObjectCamera(pose,point,width){
    pose.lookAt(point);pose.updateMatrixWorld(true);
    const rect=host.getBoundingClientRect();
    const horizontal=new Vector3(1,0,0).applyQuaternion(pose.quaternion).multiplyScalar(width/2);
    const a=point.clone().sub(horizontal).project(pose),b=point.clone().add(horizontal).project(pose);
    const projectedWidth=Math.abs(b.x-a.x)*rect.width/2;
    const factor=Math.max(1,projectedWidth/(Math.min(innerWidth,rect.width)*.78));
    const offset=pose.position.clone().sub(point);
    pose.position.copy(point).addScaledVector(offset,factor);
    pose.lookAt(point);return pose;
  }
  async function focusRoomObject(kind,immediate=false){
    if(kind!=='monitor' && kind!=='methods' && kind!=='projector' && kind!=='phone')return;
    finish();roomObjectFast=false;
    if(!roomFocusPose)roomFocusPose={position:camera.position.clone(),rotation:camera.quaternion.clone()};
    host.dataset.roomFocus=kind;
    const pose=camera.clone();pose.zoom=1;pose.updateProjectionMatrix();
    const point=kind==='phone'?new Vector3(2.46,.84,-1.07):kind==='monitor'?new Vector3(2.1,1.17,-1.3075):new Vector3(1.55,.835,-.98);
    pose.position.copy(point).add(kind==='monitor'?new Vector3(.025,.07,1.5):new Vector3(.03,1.10,.46));
    fitObjectCamera(pose,point,kind==='monitor'?.57:.86);
    await Promise.all([setMonitorPower(kind==='monitor',immediate),moveCamera(pose.position,pose.quaternion,immediate,850)]);
    await settleRoomObject(immediate);
    await setBookOpen(kind==='methods' || kind==='projector',immediate || roomObjectFast);
    await setPhoneLift(kind==='phone',immediate || roomObjectFast);
  }
  function applyPhoneLift(value){
    phoneLift=value;
    phoneReceiver.position.set(Math.sin(value*Math.PI)*.012,.132+value*.145,-.074+value*.045);
    phoneReceiver.rotation.set(value*-.18,Math.sin(value*Math.PI)*.06,value*-.12);
    updatePhoneCord(value);host.dataset.phoneLift=String(value);
  }
  function finishPhoneLift(){
    if(!phoneTween)return;
    cancelAnimationFrame(phoneFrame);const pending=phoneTween;phoneTween=undefined;
    applyPhoneLift(pending.to);pending.resolve();draw();
  }
  function setPhoneLift(value,immediate=false){
    finishPhoneLift();const to=value?1:0;
    if(immediate || reducedMotion || !visible || document.hidden || Math.abs(to-phoneLift)<.001){
      applyPhoneLift(to);draw();return Promise.resolve();
    }
    const from=phoneLift,started=performance.now();
    return new Promise(resolve=>{
      phoneTween={to,resolve};
      function step(now){
        if(!phoneTween)return;
        const t=Math.min(1,(now-started)/(to?760:920)),ease=t*t*t*(t*(t*6-15)+10);
        applyPhoneLift(from+(to-from)*ease);draw();
        if(t<1 && !document.hidden)phoneFrame=requestAnimationFrame(step);else finishPhoneLift();
      }
      phoneFrame=requestAnimationFrame(step);
    });
  }
  function setTransparencyProjection(value){
    const previous=transparencyProjection;
    transparencyProjection=value?{
      labelIndex:Math.max(0,Math.min(2,Math.round(Number(value.labelIndex)||0))),
      alignment:Math.max(0,Math.min(1,Number(value.alignment)||0))
    }:undefined;
    acetateGroup.visible=Boolean(transparencyProjection) && bookOpen>.05;
    acetateSheets[1].position.x=1.55+(1-(transparencyProjection?.alignment||0))*.035;
    host.dataset.transparencyAlignment=String(transparencyProjection?.alignment||0);
    host.dataset.transparencyLabel=transparencyProjection?String(transparencyProjection.labelIndex):'';
    if(previous?.labelIndex!==transparencyProjection?.labelIndex){
      const lowerTexture=acetateSheets[0].material.map;
      const lowerInk=lowerTexture.image.getContext('2d');
      lowerInk.clearRect(55,350,680,95);
      if(transparencyProjection){
        lowerInk.fillStyle='#426d65';lowerInk.font='42px Georgia';
        lowerInk.fillText(['Netral','Negatif','Positif'][transparencyProjection.labelIndex],60,410);
      }
      lowerTexture.needsUpdate=true;
    }
    if(Boolean(previous)!==Boolean(transparencyProjection)){
      pageInk.fillStyle='#f0e7d6';pageInk.fillRect(55,120,690,95);
      pageInk.fillStyle='#273a31';pageInk.font='52px Georgia';
      pageInk.fillText(transparencyProjection?'KarhutlaPulse':'Catatan metode',70,180);
      bookPageTexture.needsUpdate=true;
    }
    draw();
  }
  async function restoreRoomObject(immediate=false){
    const saved=roomFocusPose;roomFocusPose=undefined;
    finish();roomObjectFast=false;
    await setBookOpen(false,immediate);
    await setPhoneLift(false,immediate || roomObjectFast);
    await Promise.all([setMonitorPower(false,immediate || roomObjectFast),saved?moveCamera(saved.position,saved.rotation,immediate || roomObjectFast,850):Promise.resolve()]);
    delete host.dataset.roomFocus;
  }
  function getCloseDrawerAnchor(slug,progress){
    const cabinet=cabinets.find(item=>item.project.drawerSlug===slug || item.files.some(file=>file.project.slug===slug));
    if(!cabinet)return null;
    // Blender handle centre x, y=1.658, z=.690, transformed to Three coordinates.
    return project(new Vector3(cabinet.project.cabinetX,.69,-1.658+(progress??cabinet.progress)*.34));
  }
  function enter(){
    if(reducedMotion || !visible)return Promise.resolve();
    camera.position.copy(origin).add(new Vector3(.10,.025,.22));
    return moveCamera(origin,orientation);
  }
  function fileFor(slug){
    return cabinets.flatMap(cabinet=>cabinet.files).find(file=>file.project.slug===slug);
  }
  function fileQuad(file,offset=new Vector3()){
    scene.updateMatrixWorld(true);
    return [[-.195,.002,-.135],[.195,.002,-.135],[.195,.002,.135],[-.195,.002,.135]]
      .map(point=>project(file.folio.localToWorld(new Vector3(...point)).sub(offset)));
  }
  function finish(){roomObjectFast=true;finishSettle();finishBookOpen();finishPhoneLift();finishMonitorPower();finishTransfer();finishEntry();cancelAnimationFrame(frame);frame=undefined;if(tween){const pending=tween;tween=undefined;apply(pending.to);pending.resolve();}draw();}
  function animate(to,duration,immediate,softClose=false){
    finish();
    if(to.every((pose,i)=>pose.every((value,j)=>Math.abs(value-poses()[i][j])<.00001))){apply(to);draw();return Promise.resolve();}
    if(immediate || reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches || !visible){apply(to);draw();return Promise.resolve();}
    return new Promise((resolve)=>{
      tween={from:poses(),to,start:performance.now(),resolve};
      function step(now){
        if(!tween)return;const elapsed=Math.min(1,(now-tween.start)/duration);
        const eased=softClose?1-Math.pow(1-elapsed,3):elapsed*elapsed*elapsed*(elapsed*(elapsed*6-15)+10);
        const current=softClose===true?poses():undefined;
        apply(tween.from.map((pose,i)=>pose.map((value,j)=>{
          const next=value+(tween.to[i][j]-value)*eased;
          return softClose===true?Math.min(current[i][j],next):next;
        })));draw();
        if(elapsed<1 && !document.hidden)frame=requestAnimationFrame(step);else finish();
      }
      frame=requestAnimationFrame(step);
    });
  }
  function setFileHover(selected){
    if(selected?.location!=='drawer')selected=null;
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
    if(cabinet)hint.textContent=cabinet.project.drawerTitle;
    cancelAnimationFrame(hoverFrame);const from=cabinets.map((item)=>item.hover),start=performance.now();
    function step(now){
      const t=reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/180);
      cabinets.forEach((item,i)=>{item.hover=from[i]+((item===hovered?1:0)-from[i])*(1-Math.pow(1-t,3));});apply(poses());draw();
      if(t<1)hoverFrame=requestAnimationFrame(step);
    }
    hoverFrame=requestAnimationFrame(step);
  }
  function setInteractive(value){
    if(!value){
      cancelAnimationFrame(fileHoverFrame);hoverPointer=undefined;pointedFile=undefined;
      cabinets.forEach(item=>item.files.forEach(file=>{file.hover=0;}));
    }
    interactive=value;host.classList.toggle('is-interactive',value);
    if(!value){pointerStart=undefined;cancelAnimationFrame(hoverFrame);hovered=undefined;hint.hidden=true;cabinets.forEach((item)=>{item.hover=0;delete item.button.dataset.pressed;});apply(poses());}updateTargets();
  }
  let hoverPointer;
  let pointedFile;
  function clearPointerHover(){
    hoverPointer=undefined;
    if(hovered)setHover(null);
    if(pointedFile){pointedFile=undefined;setFileHover(null);}
  }
  function onPointerHover(event){
    if(!interactive || !visible || event.pointerType==='touch')return;
    if(hoverPointer?.x===event.clientX && hoverPointer?.y===event.clientY)return;
    hoverPointer={x:event.clientX,y:event.clientY};
    const target=event.target.closest?.('.drawer-target,.file-target');
    const cabinet=cabinets.find(item=>item.button===target);
    if(cabinet!==hovered)setHover(cabinet);
    const file=cabinets.flatMap(item=>item.files).find(item=>item.button===target);
    if(file!==pointedFile){pointedFile=file;setFileHover(file);}
  }
  host.addEventListener('pointermove',onPointerHover);
  host.addEventListener('pointerleave',clearPointerHover);
  window.addEventListener('blur',clearPointerHover);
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
      for(const file of cabinet.files){
        if(file.location!=='desk' && cabinet.project.drawerSlug!==pickingSlug)continue;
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
    const file=hitFile(event);
    if(file){onSelect(file.project.slug,file.location==='desk'?'desk-file':'file');return;}
    if(pickingSlug)return;
    const cabinet=hitDrawer(event);if(cabinet)onSelect(cabinet.project.drawerSlug,'drawer');
  });
  for(const event of ['pointercancel','lostpointercapture'])renderer.domElement.addEventListener(event,()=>{pointerStart=undefined;});
  function drawerCamera(item){
      const pose=camera.clone();pose.zoom=1;pose.updateProjectionMatrix();pose.position.set(item.project.cabinetX+.18,1.65,-.80);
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
      return pose;
  }
  function deskCamera(){
    const pose=camera.clone();pose.zoom=1;pose.updateProjectionMatrix();
    const point=deskPosition.clone();
    const rect=host.getBoundingClientRect();
    // Fit the physical folio within the visible portion of a panoramic canvas.
    const offset=new Vector3(.78*.62,.78*.86,-.04);
    pose.position.copy(point).add(offset);
    pose.lookAt(point);pose.updateMatrixWorld(true);
    const xs=[[-.215,0,-.15],[.215,0,-.15],[.215,0,.15],[-.215,0,.15]].map(corner=>{
      return new Vector3(...corner).multiplyScalar(.72).applyQuaternion(deskRotation).add(deskPosition).project(pose).x;
    });
    const width=(Math.max(...xs)-Math.min(...xs))*rect.width/2;
    const factor=Math.max(1,width/(Math.min(innerWidth,rect.width)*.78));
    pose.position.copy(point).addScaledVector(offset,factor);
    pose.lookAt(point);pose.updateMatrixWorld(true);return pose;
  }
  const ease=value=>value*value*value*(value*(value*6-15)+10);
  function finishTransfer(){
    if(!transfer)return;
    cancelAnimationFrame(transferFrame);
    const pending=transfer;transfer=undefined;
    pending.sample(1);pending.complete();pending.resolve();draw();
  }
  function moveFile(file,endPosition,endRotation,pose,returning,immediate){
    finish();
    cancelAnimationFrame(fileHoverFrame);cancelAnimationFrame(hoverFrame);
    file.hover=0;
    scene.attach(file.folio);file.location='transfer';file.folio.visible=true;
    const startPosition=file.folio.position.clone(),startRotation=file.folio.quaternion.clone();
    const startScale=file.folio.scale.x;
    const cameraPosition=camera.position.clone(),cameraRotation=camera.quaternion.clone();
    const outgoing=[startPosition,new Vector3(startPosition.x,1.23,-.63),new Vector3(endPosition.x,1.13,-.63),endPosition];
    const returningPath=[startPosition,new Vector3(startPosition.x,1.13,-.63),new Vector3(endPosition.x,1.23,-.63),endPosition];
    const points=returning?returningPath:outgoing;
    const duration=returning?1450:1400;
    function sample(progress){
      const t=ease(progress),u=1-t;
      file.folio.position.copy(points[0]).multiplyScalar(u*u*u)
        .addScaledVector(points[1],3*u*u*t).addScaledVector(points[2],3*u*t*t).addScaledVector(points[3],t*t*t);
      const rotationProgress=ease(Math.max(0,Math.min(1,(progress-.16)/.76)));
      file.folio.quaternion.slerpQuaternions(startRotation,endRotation,rotationProgress);
      // One quiet settling rotation, ending exactly on the horizontal desk surface.
      const roll=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),Math.sin(Math.PI*progress)*.045);
      file.folio.quaternion.multiply(roll);
      file.folio.scale.setScalar(startScale);
      const follow=ease(Math.max(0,Math.min(1,(progress-.10)/.9)));
      camera.position.lerpVectors(cameraPosition,pose.position,follow);
      camera.quaternion.slerpQuaternions(cameraRotation,pose.quaternion,follow);
      host.dataset.fileTransfer=file.project.slug;
    }
    function complete(){delete host.dataset.fileTransfer;file.location=returning?'drawer':'desk';}
    return new Promise(resolve=>{
      transfer={sample,complete,resolve};
      if(immediate || reducedMotion || !visible || document.hidden){finishTransfer();return;}
      const began=performance.now();
      function step(now){
        if(!transfer)return;
        const t=Math.min(1,(now-began)/duration);sample(t);draw();
        if(t<1 && !document.hidden)transferFrame=requestAnimationFrame(step);else finishTransfer();
      }
      transferFrame=requestAnimationFrame(step);
    });
  }
  function prepareDeskTransfer(slug){
    const file=fileFor(slug);
    if(!file || file.location!=='drawer')return;
    // The page contracts to this physical size before the folio enters the room.
    file.carryScale=.72;
    apply(poses());draw();
  }
  async function parkFile(slug,immediate=false){
    const file=fileFor(slug);
    if(!file)throw new Error('Berkas tidak tersedia.');
    if(file.location==='desk')return moveCamera(deskCamera().position,deskCamera().quaternion,immediate);
    const occupied=cabinets.flatMap(c=>c.files).find(item=>item!==file && item.location==='desk');
    if(occupied)throw new Error('Meja sedang dipakai berkas lain.');
    prepareDeskTransfer(slug);
    await moveFile(file,deskPosition,deskRotation,deskCamera(),false,immediate);
    host.dataset.parkedFile=slug;draw();
  }
  async function returnParkedFile(slug,immediate=false){
    const file=fileFor(slug);
    if(!file || file.location!=='desk')return;
    const cabinet=cabinets.find(item=>item.files.includes(file));
    cabinet.selectedSlug=slug;pickingSlug=undefined;
    await animate(cabinets.map(item=>[item===cabinet?1:0,item===cabinet?1:0]),570,immediate);
    const pose=drawerCamera(cabinet);
    const destination=file.fileOrigin.clone().add(new Vector3(0,.42,.48));
    const facing=pose.quaternion.clone().multiply(turn);
    file.carryScale=file.folio.scale.x;
    await moveFile(file,destination,facing,pose,true,immediate);
    cabinet.drawer.attach(file.folio);
    apply(poses());
    await animate(cabinets.map(item=>[item.progress,0]),650,immediate);
    delete file.carryScale;
    delete host.dataset.parkedFile;draw();
  }
  function dispose(){
    if(disposed)return;visible=false;finish();cancelAnimationFrame(hoverFrame);cancelAnimationFrame(fileHoverFrame);disposed=true;
    daylight.dispose();
    host.removeEventListener('pointermove',onPointerHover);
    host.removeEventListener('pointerleave',clearPointerHover);
    window.removeEventListener('blur',clearPointerHover);
    const textures=new Set(),materials=new Set();
    scene.traverse((object)=>{object.geometry?.dispose();for(const material of Array.isArray(object.material)?object.material:[object.material]){
      if(!material)continue;materials.add(material);for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
    }});
    textures.forEach((texture)=>texture.dispose());materials.forEach((material)=>material.dispose());light.shadow.map?.dispose();renderer.dispose();renderer.domElement.remove();
    cabinets.forEach(cabinet=>{cabinet.button.remove();cabinet.files.forEach(file=>file.button.remove());});hint.remove();
    phoneTarget.remove();
  }
  apply(poses());
  renderer.domElement.addEventListener('webglcontextlost',(event)=>{event.preventDefault();dispose();onFailure();});host.prepend(renderer.domElement);
  return {
    setVisible(value){visible=value;if(value)resize();else{finish();cancelAnimationFrame(hoverFrame);}},setInteractive,resize,finish,enter,
    setReducedMotion(value){reducedMotion=value;if(value)finish();},
    open(slug,immediate=false,settle=false){
      cabinets.forEach(item=>{item.files.forEach(file=>{file.folio.visible=true;});if(item.files.some(file=>file.project.slug===slug))item.selectedSlug=slug;});
      return animate(cabinets.map(item=>[item.files.some(file=>file.project.slug===slug)?1:0,0]),settle?420:570,immediate,settle?'settle':false);
    },
    close(immediate=false,softClose=false){
      pickingSlug=undefined;cancelAnimationFrame(fileHoverFrame);cabinets.forEach(cabinet=>cabinet.files.forEach(file=>{file.hover=0;}));cabinets.forEach(item=>item.files.forEach(file=>{file.folio.visible=true;}));
      return animate(cabinets.map(()=>[0,0]),softClose?520:460,immediate,softClose);
    },
    async liftFile(slug,immediate=false){
      await animate(cabinets.map(item=>[item.progress,item.selectedSlug===slug?1:0]),650,immediate);
      cabinets.forEach(cabinet=>cabinet.files.forEach(file=>{file.hover=0;}));
      apply(poses());draw();
    },
    lowerFile(slug,immediate=false){return animate(cabinets.map(item=>[item.progress,item.selectedSlug===slug?0:item.fileProgress]),650,immediate);},
    setFileVisible(slug,value){const file=fileFor(slug);if(file){file.folio.visible=value;draw();}},
    setPicking(slug){pickingSlug=slug;if(!slug){cancelAnimationFrame(fileHoverFrame);}draw();},
    setDrawerProgress(slug,progress){
      const cabinet=cabinets.find(item=>item.project.drawerSlug===slug);
      if(!cabinet)return;
      apply(cabinets.map(item=>[item===cabinet?Math.max(0,Math.min(1,progress)):item.progress,0]));draw();
    },
    focusDrawer(slug,immediate=false){
      const item=cabinets.find(item=>item.files.some(file=>file.project.slug===slug));
      const pose=drawerCamera(item);
      return moveCamera(pose.position,pose.quaternion,immediate);
    },
    focusDesk(immediate=false){const pose=deskCamera();return moveCamera(pose.position,pose.quaternion,immediate);},
    prepareDeskTransfer,parkFile,returnParkedFile,
    focusRoomObject,restoreRoomObject,setMonitorPower,getRoomObjectQuad,getCloseDrawerAnchor,setTransparencyProjection,
    getEditorialQuad(){return [[1.60,.818,-1.13],[1.98,.818,-1.13],[1.98,.818,-.85],[1.60,.818,-.85]].map(point=>project(new Vector3(...point)));},
    isFileParked(slug){return fileFor(slug)?.location==='desk';},
    getLightingContext(){return {scene,renderer};},
    setWeather(state){daylight.setWeather(state);host.dataset.weatherState=JSON.stringify(state||{});},
    updateWeather(seconds){if(visible && !disposed){daylight.update(seconds);host.dataset.weatherFrame=String((Number(host.dataset.weatherFrame)||0)+1);draw();}},
    setDaylightWeight(value,render=true){daylight.setWeight(value);if(render)draw();},
    beginTouchZoom(x,y){
      finishEntry();
      const rect=host.getBoundingClientRect();
      const ndc=new Vector3((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2,.5);
      touchZoom={position:camera.position.clone(),zoom:camera.zoom,ndc,depth:camera.position.distanceTo(target)};
    },
    scaleTouchZoom(scale){
      if(!touchZoom || !visible || !interactive)return;
      const {position,zoom,ndc,depth}=touchZoom;
      camera.position.copy(position);camera.zoom=zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
      const forward=new Vector3();camera.getWorldDirection(forward);
      const point=()=>{const ray=ndc.clone().unproject(camera).sub(camera.position).normalize();return camera.position.clone().addScaledVector(ray,depth/Math.max(.1,ray.dot(forward)));};
      const before=point();camera.zoom=Math.max(1,Math.min(2.6,zoom*scale));camera.updateProjectionMatrix();
      camera.position.add(before.sub(point()));camera.updateMatrixWorld(true);
      host.dataset.touchZoom=String(camera.zoom);draw();
    },
    panTouch(dx,dy,first){
      if(!interactive || !visible || pickingSlug)return;
      if(first || !touchPanOrigin)touchPanOrigin=camera.position.clone();
      if(camera.zoom>1.001){
        const offset=new Vector3(Math.max(-.65,Math.min(.65,-dx*.0015))/camera.zoom,Math.max(-.2,Math.min(.2,dy*.001))/camera.zoom,0).applyQuaternion(camera.quaternion);
        camera.position.copy(touchPanOrigin).add(offset);draw();return;
      }
      camera.position.copy(touchPanOrigin);
      camera.position.x=Math.max(origin.x-.65,Math.min(origin.x+.65,touchPanOrigin.x-dx*.0015));
      camera.position.y=Math.max(origin.y-.20,Math.min(origin.y+.20,touchPanOrigin.y+dy*.001));
      camera.lookAt(target);draw();
    },
    restoreCamera(immediate=false){return moveCamera(origin,orientation,immediate);},
    reset(){finish();camera.zoom=1;camera.updateProjectionMatrix();camera.position.copy(origin);camera.quaternion.copy(orientation);apply(poses());draw();},
    getFileQuad(slug){return fileQuad(fileFor(slug));},

    dispose
  };
}
