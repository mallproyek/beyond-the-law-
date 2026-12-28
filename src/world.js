import * as THREE from 'three'
// GRAYBOX sementara: geometri kotak diganti model GLB di Phase 2
export function createCourtroom() {
  const scene = new THREE.Scene(), solids = []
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
  box(5, 1.3, 1.2, 0, .65, -6.5, wood); box(1, 2.2, .3, 0, 1.1, -7.6, wood); box(.8, .8, .1, 0, 2.8, -8.8, gold, false)
  box(1.4, 1.1, 1.2, 4, .55, -5, wood)
  for (const x of [-3, 3]) { box(2.6, .8, 1, x, .4, -2, wood); box(.6, 1, .6, x, .5, -.8, wood) }
  for (const z of [2, 3.8, 5.6]) for (const x of [-3.6, 3.6]) box(4, .5, .6, x, .25, z, wood)
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a2018, 1.1))
  const sun = new THREE.DirectionalLight(0xffdcae, 2)
  sun.position.set(5, 9, 4); sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11 })
  scene.add(sun)
  return { scene, solids, sun }
}
