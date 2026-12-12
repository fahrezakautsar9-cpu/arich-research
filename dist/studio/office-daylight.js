import {
  CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace
} from './vendor/three-cabinet.min.js';

// The light is projected from the existing window onto the world-space surfaces.
// This lets the warm patches follow real cabinet movement and camera parallax.
export async function createOfficeDaylight(scene, renderer) {
  const daylight = {value: 1};
  const canopy = document.createElement('canvas');
  canopy.width = canopy.height = 1024;
  const ink = canopy.getContext('2d');
  ink.fillStyle = '#fff';
  ink.fillRect(0, 0, 1024, 1024);
  let seed = 2417;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  ink.filter = 'blur(5px)';
  ink.strokeStyle = '#29362b';
  ink.lineCap = 'round';
  for (let branch = 0; branch < 7; branch++) {
    const x = 80 + random() * 650;
    const y = 60 + random() * 600;
    ink.lineWidth = 9 + random() * 13;
    ink.beginPath();
    ink.moveTo(1050, 1100);
    ink.bezierCurveTo(820, 690, x + 80, y + 230, x, y);
    ink.stroke();
    for (let leaf = 0; leaf < 35; leaf++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 200;
      ink.fillStyle = random() > .5 ? '#425240' : '#63715a';
      ink.beginPath();
      ink.ellipse(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius,
        12 + random() * 21, 7 + random() * 11, random() * Math.PI, 0, Math.PI * 2);
      ink.fill();
    }
  }
  ink.filter = 'none';
  const canopyTexture = new CanvasTexture(canopy);
  canopyTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const materials = new Set();
  scene.traverse(object => {
    if (!object.isMesh) return;
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      if (material?.emissiveMap && material.name.includes('baked daylight')) materials.add(material);
    }
  });
  for (const material of materials) {
    const priorCompile = material.onBeforeCompile;
    const priorKey = material.customProgramCacheKey.bind(material);
    material.onBeforeCompile = (shader, activeRenderer) => {
      priorCompile.call(material, shader, activeRenderer);
      shader.uniforms.officeDaylight = daylight;
      shader.uniforms.officeCanopy = {value: canopyTexture};
      shader.vertexShader = 'varying vec3 officeSunWorld;\nvarying vec3 officeSunNormal;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <worldpos_vertex>', `
        #include <worldpos_vertex>
        officeSunWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
        officeSunNormal = normalize(mat3(modelMatrix) * objectNormal);
      `);
      shader.fragmentShader = `
        uniform float officeDaylight;
        uniform sampler2D officeCanopy;
        varying vec3 officeSunWorld;
        varying vec3 officeSunNormal;
      ` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float officeTravel = max(0.0, officeSunWorld.x + 3.22);
        vec2 officeWindow = vec2(
          (officeSunWorld.z + officeTravel * 0.85 + 1.51) / 3.12,
          (officeSunWorld.y + officeTravel * 0.35 - 0.915) / 1.77
        );
        vec2 officeInside = smoothstep(vec2(0.0), vec2(0.035), officeWindow)
          * (1.0 - smoothstep(vec2(0.965), vec2(1.0), officeWindow));
        float officeFrame = smoothstep(0.010, 0.020, abs(officeWindow.x - 0.5));
        float officeFacing = clamp(dot(normalize(officeSunNormal), normalize(vec3(-1.0, 0.35, 0.85))) * 2.0, 0.0, 1.0);
        float officePatch = officeInside.x * officeInside.y * officeFrame * officeFacing;
        float officeLeaves = texture2D(officeCanopy, clamp(officeWindow, 0.0, 1.0)).r;
        float officeClear = smoothstep(0.15, 0.95, officeLeaves);
        totalEmissiveRadiance *= mix(vec3(1.0), vec3(1.04, 1.015, 0.97), officeDaylight);
        vec3 officeWarmSurface = totalEmissiveRadiance * vec3(1.28, 1.10, 0.85)
          + vec3(0.15, 0.105, 0.045);
        vec3 officeLeafSurface = totalEmissiveRadiance * vec3(0.88, 0.90, 0.86);
        totalEmissiveRadiance = mix(totalEmissiveRadiance,
          mix(officeLeafSurface, officeWarmSurface, officeClear),
          officePatch * officeDaylight * 0.90);
      `);
    };
    material.customProgramCacheKey = () => priorKey() + '-window-daylight-v21';
    material.needsUpdate = true;
  }

  const view = document.createElement('canvas');
  view.width = 2048;
  view.height = 1152;
  const viewInk = view.getContext('2d');
  const sky = viewInk.createLinearGradient(0, 0, 0, view.height);
  sky.addColorStop(0, '#e8eddf');
  sky.addColorStop(1, '#aab58c');
  viewInk.fillStyle = sky;
  viewInk.fillRect(0, 0, view.width, view.height);
  let imageLoaded = false;
  try {
    const garden = new Image();
    garden.src = new URL('garden-view.webp?v=21', import.meta.url).href;
    await garden.decode();
    const scale = Math.max(view.width / garden.naturalWidth, view.height / garden.naturalHeight);
    const width = garden.naturalWidth * scale, height = garden.naturalHeight * scale;
    viewInk.drawImage(garden, (view.width - width) / 2, (view.height - height) / 2, width, height);
    imageLoaded = true;
  } catch {
    // The office remains usable while the optional garden image is unavailable.
  }
  const gardenTexture = new CanvasTexture(view);
  gardenTexture.colorSpace = SRGBColorSpace;
  gardenTexture.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const windowMaterial = new MeshBasicMaterial({map: gardenTexture, transparent: true, depthWrite: false});
  const windowView = new Mesh(new PlaneGeometry(3.12, 1.77), windowMaterial);
  windowView.name = 'Garden beyond the office window';
  windowView.rotation.y = Math.PI / 2;
  windowView.position.set(-3.215, 1.80, -.05);
  scene.add(windowView);

  return {
    imageLoaded,
    setWeight(value) {
      const next = Math.max(0, Math.min(1, Number(value) || 0));
      daylight.value = next;
      windowMaterial.opacity = next;
      windowView.visible = next > .001;
    },
    dispose() {
      scene.remove(windowView);
      windowView.geometry.dispose();
      windowMaterial.dispose();
      gardenTexture.dispose();
      canopyTexture.dispose();
    }
  };
}
