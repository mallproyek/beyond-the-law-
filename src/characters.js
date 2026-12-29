import * as THREE from 'three'
import { loadModel } from './assets.js'
const texLoader = new THREE.TextureLoader()
async function material(name, src) {
  const part = src.name.split('_')[1], cut = part === 'opacity' || part === 'glasses'
  const map = await texLoader.loadAsync(`models/${name}_${part}.${cut ? 'png' : 'jpg'}`)
  map.flipY = false; map.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshStandardMaterial({ map, roughness: .75, transparent: cut, alphaTest: cut ? .3 : 0, side: cut ? THREE.DoubleSide : THREE.FrontSide })
}
export async function createCharacter(name, gender) {
  const model = (await loadModel(`models/${name}.glb`)).scene
  const meshes = []; model.traverse(o => o.isMesh && meshes.push(o))
  for (const m of meshes) {
    const list = await Promise.all([m.material].flat().map(s => material(name, s)))
    m.material = Array.isArray(m.material) ? list : list[0]; m.castShadow = true; m.frustumCulled = false
  }
  const box = new THREE.Box3().setFromObject(model)
  model.scale.multiplyScalar((gender === 'f' ? 1.68 : 1.76) / (box.max.y - box.min.y))
  const root = new THREE.Group(); root.add(model)
  const mixer = new THREE.AnimationMixer(model), actions = {}
  for (const a of gender === 'm' ? ['idle', 'walk', 'talk', 'sit', 'run'] : ['idle', 'walk', 'talk', 'sit']) {
    const clip = (await loadModel(`models/${gender}_${a}.glb`)).animations[0].clone()
    // hanya rotasi (mencegah karakter bergeser); duduk perlu posisi pinggul
    clip.tracks = clip.tracks.filter(t => t.name.endsWith('.quaternion') || (a === 'sit' && /^Bip01(_Pelvis)?\.position$/.test(t.name)))
    actions[a] = mixer.clipAction(clip)
  }
  let current
  root.play = a => { if (current === a) return; actions[current]?.fadeOut(.25); actions[a].reset().fadeIn(current ? .25 : 0).play(); current = a }
  root.update = dt => mixer.update(dt)
  root.play('idle')
  return root
}
