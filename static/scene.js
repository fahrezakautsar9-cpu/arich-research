import {
  AmbientLight,
  Box3,
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  GLTFLoader
} from './vendor/three-cabinet.min.js';

const DOOR_OPEN_RAD = 95 * (Math.PI / 180);
const GLTF_URL = 'static/assets/cabinets/modern_wooden_cabinet/modern_wooden_cabinet_2k.gltf';

function makeSheetTexture(study) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FAF7F0';
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = study.accent || '#364F7C';
  ctx.fillRect(0, 0, 256, 18);

  ctx.fillStyle = '#242722';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(study.title, 20, 60);

  ctx.fillStyle = '#4E524A';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(study.topic.toUpperCase(), 20, 86);

  if (study.slug === 'karhutla-pulse') {
    ctx.fillStyle = '#6D7267';
    ctx.fillRect(20, 125, 160, 18);
    ctx.fillStyle = '#B85A43';
    ctx.fillRect(20, 155, 110, 18);
    ctx.fillStyle = '#3A6351';
    ctx.fillRect(20, 185, 32, 18);
  } else if (study.slug === 'salifort-motors') {
    ctx.fillStyle = '#8CA89B';
    ctx.fillRect(48, 125, 52, 95);
    ctx.fillStyle = '#3A6351';
    ctx.fillRect(136, 155, 52, 65);
  } else {
    ctx.strokeStyle = study.accent || '#364F7C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(24, 210);
    ctx.lineTo(90, 185);
    ctx.lineTo(155, 165);
    ctx.lineTo(225, 120);
    ctx.stroke();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = '#758096';
    ctx.beginPath();
    ctx.moveTo(24, 210);
    ctx.lineTo(90, 198);
    ctx.lineTo(155, 188);
    ctx.lineTo(225, 168);
    ctx.stroke();
  }

  ctx.strokeStyle = '#D5CCB9';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 252, 316);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function makeWoodFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#C9B396';
  ctx.fillRect(0, 0, 1024, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let x = -offset; x < 1024; x += 256) {
      const shade = ((row * 7 + x) % 19) - 9;
      ctx.fillStyle = `rgb(${198 + shade}, ${174 + shade}, ${144 + shade})`;
      ctx.fillRect(x, y, 254, plankH - 2);
      ctx.strokeStyle = 'rgba(92, 70, 48, 0.16)';
      ctx.lineWidth = 1.2;
      for (let g = 0; g < 5; g++) {
        const gy = y + 10 + g * 11;
        ctx.beginPath();
        ctx.moveTo(x + 4, gy);
        ctx.bezierCurveTo(x + 80, gy + (g % 2 ? 2 : -2), x + 170, gy - 1, x + 250, gy);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(74, 56, 38, 0.25)';
    ctx.fillRect(0, y + plankH - 2, 1024, 2);
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function makeWallTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#F5F0E4');
  grad.addColorStop(0.55, '#ECE5D6');
  grad.addColorStop(1, '#E0D7C5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle warm window sunlight cast from top-left
  ctx.save();
  const sun = ctx.createLinearGradient(60, 0, 620, 480);
  sun.addColorStop(0, 'rgba(255, 249, 232, 0.42)');
  sun.addColorStop(1, 'rgba(255, 249, 232, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.moveTo(80, 0);
  ctx.lineTo(420, 0);
  ctx.lineTo(740, 512);
  ctx.lineTo(240, 512);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function makeRugTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#E3DAC8';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = 'rgba(130, 118, 98, 0.14)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 256; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#C7BBA5';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function createFramedPrint(accentColor) {
  const group = new Group();
  const frame = new Mesh(
    new BoxGeometry(0.15, 0.19, 0.012),
    new MeshStandardMaterial({ color: 0x5c4a39, roughness: 0.7 })
  );
  group.add(frame);

  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FAF7F0';
  ctx.fillRect(0, 0, 160, 200);
  ctx.strokeStyle = '#D5CCB9';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 132, 172);
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.arc(80, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = '#3B3D36';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(36, 134);
  ctx.lineTo(66, 98);
  ctx.lineTo(94, 114);
  ctx.lineTo(124, 68);
  ctx.stroke();

  const artTex = new CanvasTexture(c);
  artTex.colorSpace = SRGBColorSpace;
  const art = new Mesh(
    new PlaneGeometry(0.125, 0.165),
    new MeshStandardMaterial({ map: artTex, roughness: 0.9 })
  );
  art.position.z = 0.007;
  group.add(art);
  return group;
}

export async function initCabinetScene({ stageEl, slots, onFallback }) {
  if (!stageEl || !slots.length) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'room-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    onFallback?.('webgl-init-failed', err);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;

  const scene = new Scene();

  // 3/4 orthographic-style camera: ~12 deg from front, ~12 deg from above
  const camera = new OrthographicCamera(-1.5, 1.5, 1, -1, 0.1, 20);
  const camDist = 6;
  const yaw = 10 * (Math.PI / 180);
  const pitch = 12 * (Math.PI / 180);
  camera.position.set(
    camDist * Math.sin(yaw) * Math.cos(pitch),
    camDist * Math.sin(pitch) + 0.08,
    camDist * Math.cos(yaw) * Math.cos(pitch)
  );
  camera.lookAt(0, 0.06, 0);

  const ambient = new AmbientLight(0xfff9ee, 1.35);
  scene.add(ambient);

  const keyLight = new DirectionalLight(0xfffdf7, 2.15);
  keyLight.position.set(-2.5, 4.2, 3.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 12;
  keyLight.shadow.camera.left = -2.2;
  keyLight.shadow.camera.right = 2.2;
  keyLight.shadow.camera.top = 1.5;
  keyLight.shadow.camera.bottom = -1.5;
  scene.add(keyLight);

  const fillLight = new DirectionalLight(0xf5f1e8, 0.75);
  fillLight.position.set(2.0, 1.4, 3.6);
  scene.add(fillLight);

  // Real workspace room environment: oak plank floor, woven rug, plaster wall, trim & prints
  const floorMesh = new Mesh(
    new PlaneGeometry(8.0, 3.0),
    new MeshStandardMaterial({ map: makeWoodFloorTexture(), roughness: 0.72, metalness: 0.02 })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, -0.022, 0.45);
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  const rugMesh = new Mesh(
    new PlaneGeometry(1.48, 0.56),
    new MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.95, metalness: 0 })
  );
  rugMesh.rotation.x = -Math.PI / 2;
  rugMesh.position.set(0, -0.0205, 0.03);
  rugMesh.receiveShadow = true;
  scene.add(rugMesh);

  const wallMesh = new Mesh(
    new PlaneGeometry(8.0, 1.8),
    new MeshStandardMaterial({ map: makeWallTexture(), roughness: 0.92, metalness: 0 })
  );
  wallMesh.position.set(0, 0.85, -0.22);
  wallMesh.receiveShadow = true;
  scene.add(wallMesh);

  const baseboard = new Mesh(
    new BoxGeometry(8.0, 0.042, 0.016),
    new MeshStandardMaterial({ color: 0xddd4c3, roughness: 0.78 })
  );
  baseboard.position.set(0, -0.001, -0.212);
  baseboard.receiveShadow = true;
  scene.add(baseboard);

  const dadoRail = new Mesh(
    new BoxGeometry(8.0, 0.012, 0.014),
    new MeshStandardMaterial({ color: 0xd8cebc, roughness: 0.78 })
  );
  dadoRail.position.set(0, 0.175, -0.213);
  scene.add(dadoRail);

  const printLeft = createFramedPrint('#B85A43');
  printLeft.position.set(-0.56, 0.255, -0.21);
  scene.add(printLeft);

  const printRight = createFramedPrint('#364F7C');
  printRight.position.set(0.56, 0.255, -0.21);
  scene.add(printRight);

  const shadowFloor = new Mesh(
    new PlaneGeometry(6, 3),
    new ShadowMaterial({ opacity: 0.22 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -0.0195;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Load single 2K PBR glTF once and clone for 3 instances (sharing GPU textures)
  let gltf;
  try {
    const loader = new GLTFLoader();
    gltf = await loader.loadAsync(GLTF_URL);
  } catch (err) {
    renderer.dispose();
    onFallback?.('glb-load-failed', err);
    return null;
  }

  const cabinets = new Map();
  const baseTemplate = gltf.scene;
  const box = new Box3().setFromObject(baseTemplate);
  const center = new Vector3();
  box.getCenter(center);
  const targetScale = 0.15; // 2.44m -> ~0.366m wide

  slots.forEach((slot) => {
    const slug = slot.dataset.slug;
    const study = {
      slug,
      title: slot.querySelector('.plate-label')?.textContent?.trim() || slug,
      topic: slot.querySelector('.sheet-kicker')?.textContent?.trim() || '',
      accent: getComputedStyle(slot).getPropertyValue('--study-accent').trim() || '#364F7C'
    };

    const root = new Group();
    const model = baseTemplate.clone(true);
    let doorLeft = null;
    let doorRight = null;

    model.traverse((obj) => {
      if (obj.name === 'modern_wooden_cabinet_door_l') {
        doorLeft = obj;
        obj.userData.baseQuat = obj.quaternion.clone();
      }
      if (obj.name === 'modern_wooden_cabinet_door_r') {
        doorRight = obj;
        obj.userData.baseQuat = obj.quaternion.clone();
      }
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    model.position.set(-center.x * targetScale, 0, -center.z * targetScale);
    model.scale.setScalar(targetScale);

    const modelGroup = new Group();
    modelGroup.add(model);
    root.add(modelGroup);

    // Emerging study sheet tucked inside behind the double doors
    const sheetMat = new MeshBasicMaterial({ map: makeSheetTexture(study) });
    const sheetMesh = new Mesh(new PlaneGeometry(0.14, 0.17), sheetMat);
    sheetMesh.position.set(0, 0.055, 0.0);
    sheetMesh.scale.setScalar(0.48);
    sheetMesh.visible = false;
    root.add(sheetMesh);

    scene.add(root);
    cabinets.set(slug, {
      slug,
      slot,
      root,
      doorLeft,
      doorRight,
      sheetMesh,
      hoverAmount: 0,
      targetHover: 0,
      openProgress: 0,
      sheetProgress: 0
    });
  });

  const roomEl = stageEl.closest('.archive-room') || stageEl;
  roomEl.insertBefore(canvas, roomEl.firstChild);
  stageEl.classList.add('has-3d');

  let rafId = 0;
  let dirty = true;
  let activeAnim = null;

  function syncLayout() {
    const roomRect = roomEl.getBoundingClientRect();
    if (roomRect.width < 10 || roomRect.height < 10) return;

    const firstVisual = slots[0]?.querySelector('.cabinet-visual');
    const visualRect = firstVisual ? firstVisual.getBoundingClientRect() : roomRect;
    const w = roomRect.width;
    const h = roomRect.height;

    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    renderer.setSize(w, h, false);

    // Position camera frustum so the cabinet floor sits right above the nameplates
    const visCenterY = visualRect.bottom - roomRect.top;
    const floorNorm = 1 - (visCenterY / h) * 2; // NDC Y where cabinet feet rest
    const frustumH = 0.86;
    const worldFloorOffset = -0.02;
    const camCenterY = worldFloorOffset - (floorNorm * frustumH) / 2 - 0.11;

    const aspect = w / h;
    camera.left = (-frustumH * aspect) / 2;
    camera.right = (frustumH * aspect) / 2;
    camera.top = frustumH / 2 + camCenterY;
    camera.bottom = -frustumH / 2 + camCenterY;
    camera.updateProjectionMatrix();

    slots.forEach((slot) => {
      const cab = cabinets.get(slot.dataset.slug);
      const vis = slot.querySelector('.cabinet-visual');
      if (!cab || !vis) return;
      const r = vis.getBoundingClientRect();
      const relX = ((r.left + r.width / 2 - roomRect.left) / w) * 2 - 1;
      const worldX = relX * ((frustumH * aspect) / 2);
      cab.root.position.set(worldX, -0.02, 0);
    });

    dirty = true;
    scheduleRender();
  }

  function renderFrame(now) {
    rafId = 0;
    if (document.hidden) return;

    let needsMore = false;

    if (activeAnim) {
      const elapsed = now - activeAnim.start;
      const cab = cabinets.get(activeAnim.slug);
      if (cab) {
        if (activeAnim.dir === 'open') {
          cab.openProgress = Math.min(1, elapsed / 260);
          cab.sheetProgress = elapsed > 260 ? Math.min(1, (elapsed - 260) / 160) : 0;
          if (elapsed < 420) {
            needsMore = true;
          } else {
            const done = activeAnim.onComplete;
            activeAnim = null;
            done?.();
          }
        } else {
          const t = Math.min(1, elapsed / 300);
          cab.sheetProgress = Math.max(0, 1 - t * 2);
          cab.openProgress = Math.max(0, 1 - t);
          if (t < 1) {
            needsMore = true;
          } else {
            const done = activeAnim.onComplete;
            activeAnim = null;
            done?.();
          }
        }
      }
    }

    cabinets.forEach((cab) => {
      const diff = cab.targetHover - cab.hoverAmount;
      if (Math.abs(diff) > 0.005) {
        cab.hoverAmount += diff * 0.22;
        needsMore = true;
      } else {
        cab.hoverAmount = cab.targetHover;
      }

      const easeOpen = 1 - Math.pow(1 - cab.openProgress, 3);
      const easeSheet = 1 - Math.pow(1 - cab.sheetProgress, 2);
      const hoverRad = cab.hoverAmount * (14 * (Math.PI / 180));
      const swing = Math.max(hoverRad, easeOpen * DOOR_OPEN_RAD);
      const yAxis = new Vector3(0, 1, 0);

      if (cab.doorLeft) {
        cab.doorLeft.quaternion.setFromAxisAngle(yAxis, -swing);
      }
      if (cab.doorRight) {
        cab.doorRight.quaternion.setFromAxisAngle(yAxis, Math.PI + swing);
      }

      cab.sheetMesh.visible = easeSheet > 0.01;
      cab.sheetMesh.position.z = 0.0 + easeSheet * 0.22;
      cab.sheetMesh.position.y = 0.055 + easeSheet * 0.065;
      cab.sheetMesh.scale.setScalar(0.48 + easeSheet * 0.72);
    });

    renderer.render(scene, camera);
    dirty = false;

    if (needsMore || dirty) {
      scheduleRender();
    }
  }

  function scheduleRender() {
    if (!rafId && !document.hidden) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    stageEl.classList.remove('has-3d');
    canvas.remove();
    onFallback?.('webgl-context-lost');
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && dirty) scheduleRender();
  });

  syncLayout();
  window.addEventListener('resize', syncLayout);

  return {
    setHover(slug, isHover) {
      const cab = cabinets.get(slug);
      if (!cab) return;
      cab.targetHover = isHover ? 1 : 0;
      scheduleRender();
    },
    openCabinet(slug, onComplete) {
      activeAnim = { slug, dir: 'open', start: performance.now(), onComplete };
      scheduleRender();
    },
    closeCabinet(slug, onComplete) {
      activeAnim = { slug, dir: 'close', start: performance.now(), onComplete };
      scheduleRender();
    },
    resetImmediate(slug) {
      activeAnim = null;
      const cab = cabinets.get(slug);
      if (cab) {
        cab.openProgress = 0;
        cab.sheetProgress = 0;
        cab.hoverAmount = 0;
        cab.targetHover = 0;
        dirty = true;
        scheduleRender();
      }
    },
    getSheetScreenRect(slug) {
      const cab = cabinets.get(slug);
      if (!cab) return null;
      const v = cab.sheetMesh.getWorldPosition(new Vector3()).project(camera);
      const r = canvas.getBoundingClientRect();
      return {
        left: r.left + ((v.x + 1) / 2) * r.width - 70,
        top: r.top + ((-v.y + 1) / 2) * r.height - 85,
        width: 140,
        height: 170
      };
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncLayout);
      renderer.dispose();
      stageEl.classList.remove('has-3d');
      canvas.remove();
    }
  };
}
