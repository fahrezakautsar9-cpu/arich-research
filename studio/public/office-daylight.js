import {
  CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace
} from './vendor/three-cabinet.min.js';

// The light is projected from the existing window onto the world-space surfaces.
// This lets the warm patches follow real cabinet movement and camera parallax.
export async function createOfficeDaylight(scene, renderer) {
  const daylight = {value: 1};
  const cloud = {value: 0}, rain = {value: 0}, blue = {value: 0};
  const weatherTime = {value: 0};
  const weather = {night: 0, staticRain: false};
  const unit = value => Math.max(0, Math.min(1, Number(value) || 0));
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
      shader.uniforms.officeCloud = cloud;
      shader.uniforms.officeBlue = blue;
      shader.vertexShader = 'varying vec3 officeSunWorld;\nvarying vec3 officeSunNormal;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <worldpos_vertex>', `
        #include <worldpos_vertex>
        officeSunWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
        officeSunNormal = normalize(mat3(modelMatrix) * objectNormal);
      `);
      shader.fragmentShader = `
        uniform float officeDaylight;
        uniform sampler2D officeCanopy;
        uniform float officeCloud;
        uniform float officeBlue;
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
        // Diffuse skylight replaces the strong direct patch as cloud cover grows.
        officeClear = mix(officeClear, 0.68, officeCloud);
        float officeDirect = officeDaylight * (1.0 - 0.94 * officeCloud) * (1.0 - 0.98 * officeBlue);
        totalEmissiveRadiance *= mix(vec3(1.0), vec3(1.04, 1.015, 0.97), officeDaylight);
        vec3 officeWarmSurface = totalEmissiveRadiance * vec3(1.28, 1.10, 0.85)
          + vec3(0.15, 0.105, 0.045);
        vec3 officeLeafSurface = totalEmissiveRadiance * vec3(0.88, 0.90, 0.86);
        totalEmissiveRadiance = mix(totalEmissiveRadiance,
          mix(officeLeafSurface, officeWarmSurface, officeClear),
          officePatch * officeDirect * 0.90);
        vec3 officeCloudLight = vec3(0.76, 0.81, 0.85);
        vec3 officeBlueLight = vec3(0.47, 0.59, 0.79);
        // Color only the daytime contribution so the warm night lamp stays warm.
        totalEmissiveRadiance *= mix(vec3(1.0), officeCloudLight,
          officeCloud * officeDaylight * 0.70);
        totalEmissiveRadiance *= mix(vec3(1.0), officeBlueLight,
          officeBlue * officeDaylight * 0.72);
      `);
    };
    material.customProgramCacheKey = () => priorKey() + '-window-weather-v25';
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
  windowMaterial.onBeforeCompile = shader => {
    shader.uniforms.officeCloud = cloud;
    shader.uniforms.officeRain = rain;
    shader.uniforms.officeBlue = blue;
    shader.uniforms.officeWeatherTime = weatherTime;
    shader.fragmentShader = `
      uniform float officeCloud;
      uniform float officeRain;
      uniform float officeBlue;
      uniform float officeWeatherTime;
      float officeWeatherHash(float seed) { return fract(sin(seed * 127.1 + 311.7) * 43758.5453); }
    ` + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      #ifdef USE_MAP
        vec2 windowUv = vMapUv;
        float luminance = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(luminance), officeCloud * 0.30 + officeBlue * 0.16);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.69, 0.77), officeCloud * 0.82);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.27, 0.40, 0.68), officeBlue);
        // Two sparse layers of glass-bound droplets. The material stays on the
        // existing window plane and receives the same frame occlusion as its view.
        float wetLight = 0.0;
        float wetShade = 0.0;
        for (int layer = 0; layer < 2; layer++) {
          float count = 31.0 + float(layer) * 17.0;
          float column = floor(windowUv.x * count);
          float seed = column + float(layer) * 91.7;
          float random = officeWeatherHash(seed);
          float wetColumn = step(0.73, officeWeatherHash(seed + 49.0));
          float localX = fract(windowUv.x * count) - (0.25 + random * 0.50);
          float dropY = fract(random * 8.3 - officeWeatherTime * (0.035 + random * 0.035));
          float localY = windowUv.y - dropY;
          float bead = exp(-pow(localX * 23.0, 2.0) - pow(localY * 180.0, 2.0));
          float trail = (1.0 - smoothstep(0.008, 0.026, abs(localX)))
            * smoothstep(-0.012, 0.0, localY) * (1.0 - smoothstep(0.0, 0.075, localY));
          wetLight += wetColumn * (bead * 0.32 + trail * 0.08);
          wetShade += wetColumn * exp(-pow((localX - 0.023) * 27.0, 2.0) - pow(localY * 170.0, 2.0)) * 0.10;
        }
        float reflection = pow(1.0 - windowUv.x, 3.0) * (0.010 + 0.035 * officeRain);
        diffuseColor.rgb = diffuseColor.rgb * (1.0 - wetShade * officeRain)
          + vec3(0.60, 0.73, 0.87) * wetLight * officeRain
          + vec3(0.50, 0.59, 0.68) * reflection;
      #endif
    `);
  };
  windowMaterial.customProgramCacheKey = () => 'office-garden-weather-v25';
  const windowView = new Mesh(new PlaneGeometry(3.12, 1.77), windowMaterial);
  windowView.name = 'Garden beyond the office window';
  windowView.rotation.y = Math.PI / 2;
  windowView.position.set(-3.215, 1.80, -.05);
  scene.add(windowView);

  function updateWindowVisibility() {
    const outside = Math.max(daylight.value, blue.value * 0.82);
    windowMaterial.opacity = outside;
    windowView.visible = outside > .001;
  }

  return {
    imageLoaded,
    setWeather({cloud: cloudAmount = 0, rain: rainAmount = 0, blue: blueAmount = 0,
      night = 0, staticRain = false} = {}) {
      cloud.value = unit(cloudAmount);rain.value = unit(rainAmount);blue.value = unit(blueAmount);
      weather.night = unit(night);weather.staticRain = Boolean(staticRain);
      if (weather.staticRain) weatherTime.value = 0;
      updateWindowVisibility();
    },
    update(timeSeconds = 0) {
      weatherTime.value = weather.staticRain ? 0 : Math.max(0, Number(timeSeconds) || 0);
    },
    get needsAnimation() { return rain.value > .001 && !weather.staticRain && windowView.visible; },
    setWeight(value) {
      const next = Math.max(0, Math.min(1, Number(value) || 0));
      daylight.value = next;
      updateWindowVisibility();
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
