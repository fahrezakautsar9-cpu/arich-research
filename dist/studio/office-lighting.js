import {DirectionalLight, GLTFLoader} from './vendor/three-cabinet.min.js';

// Night shares the daytime model's final lightmap UVs. Only its baked textures
// survive loading; the additional geometry is never attached to the scene.
export function createOfficeLighting(scene, renderer, {onChange = () => {}, canApply = () => true} = {}) {
  const pairs = [];
  const dynamicLights = [];
  scene.traverse(object => {
    if (object.isAmbientLight || object.isDirectionalLight) {
      dynamicLights.push({light: object, intensity: object.intensity});
    }
    if (!object.isMesh) return;
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      if (material.emissiveMap && material.name.includes('baked daylight')) {
        pairs.push({node: object.name, material, day: material.emissiveMap, shader: null});
      }
    }
  });
  const lamp = new DirectionalLight(0xffba75, 0);
  lamp.visible = false;
  lamp.position.set(1.5, 1.55, -1.10);
  lamp.target.position.set(1.85, .78, -.94);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  Object.assign(lamp.shadow.camera, {left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: .1, far: 5});
  lamp.shadow.bias = -.0002;
  scene.add(lamp, lamp.target);
  let loading;
  let weight = 0;
  let disposed = false;
  let revision = 0;
  let installed = false;
  let weather = {cloud:0,rain:0,blue:0};
  const textures = new Set();

  async function loadNight() {
    const gltf = await new GLTFLoader().loadAsync(new URL('office-corner-night.glb?v=10', import.meta.url).href);
    const byNode = new Map();
    gltf.scene.traverse(object => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      const baked = materials.find(material => material.emissiveMap && material.name.includes('baked night'));
      if (baked) byNode.set(object.name, baked.emissiveMap);
    });
    for (const pair of pairs) {
      if (!byNode.has(pair.node)) throw new Error('Atlas malam tidak lengkap: ' + pair.node);
    }
    const keep = new Set(pairs.map(pair => byNode.get(pair.node)));
    gltf.scene.traverse(object => {
      if (!object.isMesh) return;
      object.geometry.dispose();
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        for (const value of Object.values(material)) {
          if (value?.isTexture && !keep.has(value)) value.dispose();
        }
        material.dispose();
      }
    });
    if (disposed) {
      keep.forEach(texture => texture.dispose());
      return;
    }
    for (const pair of pairs) {
      pair.night = byNode.get(pair.node);
      textures.add(pair.night);
      pair.night.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    }
  }

  function installNight() {
    if (installed) return;
    installed = true;
    for (const pair of pairs) {
      const previousCompile = pair.material.onBeforeCompile;
      const previousCacheKey = pair.material.customProgramCacheKey();
      pair.material.onBeforeCompile = (shader, renderer) => {
        previousCompile.call(pair.material, shader, renderer);
        shader.uniforms.officeNightMap = {value: pair.night};
        shader.uniforms.officeNightWeight = {value: weight};
        shader.fragmentShader = 'uniform sampler2D officeNightMap;\nuniform float officeNightWeight;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
          #ifdef USE_EMISSIVEMAP
            vec3 officeDayColor = texture2D(emissiveMap, vEmissiveMapUv).rgb;
            vec3 officeNightColor = texture2D(officeNightMap, vEmissiveMapUv).rgb;
            totalEmissiveRadiance = mix(totalEmissiveRadiance * officeDayColor, officeNightColor, officeNightWeight);
          #endif
        `);
        pair.shader = shader;
      };
      pair.material.customProgramCacheKey = () => previousCacheKey+'-office-night-atlas-v10';
      pair.material.needsUpdate = true;
    }
  }

  function apply(value) {
    weight = value;
    if (value > 0) installNight();
    for (const pair of pairs) {
      if (pair.shader) pair.shader.uniforms.officeNightWeight.value = value;
    }
    dynamicLights.forEach(({light, intensity}) => {
      const sky = light.isAmbientLight ? 1 - .10 * weather.cloud : (1 - .80 * weather.cloud) * (1 - .65 * weather.blue);
      light.intensity = intensity * (light.isAmbientLight ? 1 - .68 * value : 1 - .96 * value) * sky;
    });
    const warmth = Math.max(value,weather.cloud*.18,weather.rain*.28);
    lamp.intensity = 1.1 * warmth;
    lamp.visible = warmth > 0;
    onChange(value);
  }

  return {
    setWeather(state={}) {
      const unit=value=>Math.max(0,Math.min(1,Number(value)||0));
      weather={cloud:unit(state.cloud),rain:unit(state.rain),blue:unit(state.blue)};
    },
    async setNightMix(value) {
      const operation = ++revision;
      const next = Math.max(0, Math.min(1, Number(value) || 0));
      if (next > 0) {
        loading ||= loadNight().catch(error => { loading = undefined; throw error; });
        await loading;
      }
      if (!disposed && operation === revision && canApply()) apply(next);
    },
    getWeight: () => weight,
    dispose() {
      disposed = true;
      textures.forEach(texture => texture.dispose());
      lamp.shadow.map?.dispose();
      scene.remove(lamp, lamp.target);
    }
  };
}
