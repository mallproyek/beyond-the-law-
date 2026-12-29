import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
// Tekstur dibuat di kode, jadi tidak ada urusan lisensi
function texture(base, line, repeat, draw) {
  const c = document.createElement('canvas'); c.width = c.height = 512
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 512); g.strokeStyle = line; draw(g)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
const grain = g => { for (let i = 0; i < 220; i++) { g.globalAlpha = .1 + Math.random() * .35; g.lineWidth = .5 + Math.random() * 2; const y = Math.random() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + Math.random() * 14 - 7, 340, y + Math.random() * 14 - 7, 512, y); g.stroke() } }
const veins = g => {
  for (let i = 0; i < 40; i++) { g.globalAlpha = .12 + Math.random() * .25; g.lineWidth = Math.random() * 2.5; let x = Math.random() * 512, y = Math.random() * 512; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 8; j++) g.lineTo(x += Math.random() * 50 - 15, y += Math.random() * 50 - 25); g.stroke() }
  g.globalAlpha = .8; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256)
}
export function createFurniture() {
  const mats = {
    wood: new THREE.MeshStandardMaterial({ map: texture('#6b3f22', '#2c160a', [1, 1], grain), roughness: .4 }),
    marble: new THREE.MeshStandardMaterial({ map: texture('#cfc6b4', '#6d665c', [6, 8], veins), roughness: .18 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: .55 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc9a45c, metalness: .7, roughness: .3 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: .9 })
  }
  const parts = Object.fromEntries(Object.keys(mats).map(k => [k, []]))
  const add = (m, geo, x, y, z) => parts[m].push((geo.index ? geo.toNonIndexed() : geo).translate(x, y, z))
  const block = (m, w, h, d, x, y, z, r = .02) => add(m, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)), x, y, z)
  const rod = (m, r, h, x, y, z) => add(m, new THREE.CylinderGeometry(r, r, h, 10), x, y, z)
  const desk = (w, h, d, x, z) => {
    block('wood', w + .12, .08, d + .12, x, h, z)
    block('wood', w, h - .08, .06, x, (h - .08) / 2, z - d / 2 + .05)
    for (const s of [-1, 1]) block('wood', .08, h, d, x + s * (w / 2 - .04), h / 2, z)
    for (let i = -w / 2 + .5; i < w / 2 - .2; i += .8) block('wood', .6, h * .55, .03, x + i, h / 2, z - d / 2)
  }
  const mic = (x, y, z) => { rod('leather', .07, .02, x, y, z); rod('brass', .012, .3, x, y + .15, z); add('leather', new THREE.SphereGeometry(.035, 10, 8), x, y + .31, z) }
  const chair = (x, z) => {
    block('leather', .55, .1, .55, x, .47, z, .04); block('leather', .55, .65, .1, x, .85, z + .25, .04)
    for (const a of [-.23, .23]) for (const b of [-.23, .23]) rod('wood', .03, .44, x + a, .22, z + b)
  }
  add('marble', new THREE.PlaneGeometry(13.7, 17.7).rotateX(-Math.PI / 2), 0, .005, 0)
  // meja hakim di atas panggung
  block('wood', 6, .3, 2.6, 0, .15, -7.4); desk(5, 1.3, 1.1, 0, -6.4)
  block('leather', 1, 1.6, .18, 0, 1.7, -7.75, .08); mic(-.6, 1.34, -6.2)
  block('paper', .3, .02, .42, .5, 1.35, -6.3); rod('wood', .05, .16, 1.3, 1.45, -6.3)
  add('brass', new THREE.TorusGeometry(.5, .06, 8, 32), 0, 3, -8.8)
  desk(1.4, 1.05, 1.1, 4, -5); mic(4, 1.09, -5); chair(4, -4.1)
  for (const x of [-3, 3]) { desk(2.6, .78, .9, x, -2); chair(x, -.8); mic(x - .7, .82, -2); for (const i of [0, .4]) block('paper', .28, .02 + i * .05, .4, x + i, .84, -1.9) }
  // pagar pembatas dan bangku pengunjung
  for (const s of [-1, 1]) { block('wood', 5.6, .08, .12, s * 3.9, .9, .7); for (let i = 1.2; i < 6.7; i += .35) rod('wood', .035, .88, s * i, .44, .7) }
  for (const z of [2, 3.8, 5.6]) for (const x of [-3.6, 3.6]) {
    block('wood', 4, .1, .55, x, .45, z); block('wood', 4, .55, .08, x, .78, z + .27)
    for (const a of [-1.95, 0, 1.95]) block('wood', .1, .5, .6, x + a, .25, z)
  }
  // lis dinding dan pilar
  for (const s of [-1, 1]) { block('wood', .1, 1.1, 17.7, s * 6.82, .55, 0); for (const z of [-6, -2, 2, 6]) block('marble', .3, 4, .5, s * 6.72, 2, z) }
  block('wood', 13.7, 1.1, .1, 0, .55, -8.8)
  const group = new THREE.Group()
  for (const [k, list] of Object.entries(parts)) { const o = new THREE.Mesh(mergeGeometries(list), mats[k]); o.castShadow = k !== 'marble'; o.receiveShadow = true; group.add(o) }
  return group
}
