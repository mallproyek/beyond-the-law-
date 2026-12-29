import * as THREE from 'three'
import { createFurniture } from './furniture.js'
// GRAYBOX sementara: geometri kotak diganti model GLB di Phase 2
export function createCourtroom() {
  const scene = new THREE.Scene(), solids = [], sun_target = new THREE.Object3D()
  scene.background = new THREE.Color(0x0b0a09)
  const mat = (color, roughness = .6) => new THREE.MeshStandardMaterial({ color, roughness })
  const wood = mat(0x5a351f, .45), wall = mat(0x8d8272, .9), floor = mat(0x3b342d, .25), gold = mat(0xa8823f, .35)
  const box = (w, h, d, x, y, z, m, solid = true) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o)
    if (solid) solids.push(new THREE.Box3().setFromObject(o))
    return o
  }
  box(14, .2, 18, 0, -.1, 0, floor, false)
  for (const x of [-7, 7]) box(.3, 4, 18, x, 2, 0, wall)
  for (const z of [-9, 9]) box(14, 4, .3, 0, 2, z, wall)
  const hide = (...a) => { box(...a, wood).visible = false }  // kolider; visualnya di furniture.js
  hide(5, 1.3, 1.2, 0, .65, -6.5); hide(1.4, 1.1, 1.2, 4, .55, -5)
  for (const x of [-3, 3]) { hide(2.6, .8, 1, x, .4, -2); hide(.6, 1, .6, x, .5, -.8) }
  for (const z of [2, 3.8, 5.6]) for (const x of [-3.6, 3.6]) hide(4, .5, .6, x, .25, z)
  for (const x of [-3.9, 3.9]) hide(5.6, .9, .12, x, .45, .7)
  scene.add(createFurniture())
  // TKP: kantor, digeser ke x=40
  box(10, .2, 10, 40, -.1, 0, floor, false)
  for (const x of [35, 45]) box(.3, 3, 10, x, 1.5, 0, wall)
  for (const z of [-5, 5]) box(10, 3, .3, 40, 1.5, z, wall)
  box(2.2, .8, 1, 38, .4, -1, wood); box(1, 1.4, .8, 43.5, .7, -4, mat(0x333a40, .3))
  const npc = (x, z, c) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 1.1), mat(c)); o.position.set(x, .85, z); solids.push(new THREE.Box3().setFromObject(o)) }
  npc(-1.2, -.6, 0x7a4b2a); npc(37, 2.5, 0x2f6b5a); npc(42.5, 2, 0x6b2f3a)
  for (const [x, z] of [[38, -1], [43.5, -3.4], [36, -4]]) box(.25, .25, .25, x, 1.55, z, gold, false)
  const points = [
    { x: -1.2, z: -.6, talk: 'raka', label: 'Bicara: Raka' }, { x: 37, z: 2.5, talk: 'sinta', label: 'Bicara: Sinta' },
    { x: 42.5, z: 2, talk: 'dimas', label: 'Bicara: Dimas' }, { x: 36, z: -4, ev: 'log', label: 'Periksa panel pintu' },
    { x: 43.5, z: -3.4, ev: 'brankas', label: 'Periksa brankas' }, { x: -3, z: -.8, sit: true, label: 'Duduk' }, { x: 0, z: -5, trial: true, label: 'Mulai sidang' }]
  scene.add(sun_target)
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a2018, 1.9))
  const sun = new THREE.DirectionalLight(0xffdcae, 2)
  sun.position.set(5, 9, 4); sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11 })
  scene.add(sun)
  sun.target = sun_target
  return { scene, solids, sun, points }
}
