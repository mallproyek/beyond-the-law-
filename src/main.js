import * as THREE from 'three'
import { EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, SMAAEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing'
import { createCourtroom } from './world.js'
import { createInput } from './input.js'

const $ = id => document.getElementById(id)
const Q = { rendah: { dpr: .75, shadow: false, fx: false }, sedang: { dpr: 1, shadow: true, fx: false }, tinggi: { dpr: 1.5, shadow: true, fx: true } }
let quality = 'sedang'
try { const q = localStorage.getItem('btl-quality'); if (Q[q]) quality = q } catch {}

const renderer = new THREE.WebGLRenderer({ canvas: $('c'), powerPreference: 'high-performance' })
const world = createCourtroom(), camera = new THREE.PerspectiveCamera(55, 1, .1, 60)
const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType })
composer.addPass(new RenderPass(world.scene, camera))
composer.addPass(new EffectPass(camera, new BloomEffect({ intensity: .4, luminanceThreshold: .85 }), new VignetteEffect(), new SMAAEffect(),
  new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })))

// Pemain (graybox)
const player = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 1.1), new THREE.MeshStandardMaterial({ color: 0x1d2433 }))
player.position.set(0, .85, 7.5); player.castShadow = true; world.scene.add(player)

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q[quality].dpr))
  composer.setSize(innerWidth, innerHeight)
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix()
}
function applyQuality() {
  const c = Q[quality]
  renderer.shadowMap.enabled = c.shadow; world.sun.castShadow = c.shadow
  renderer.toneMapping = c.fx ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping
  world.scene.traverse(o => { if (o.material) o.material.needsUpdate = true })
  $('quality').textContent = 'Grafis: ' + quality; resize()
}
$('quality').onclick = () => {
  const n = Object.keys(Q); quality = n[(n.indexOf(quality) + 1) % 3]
  try { localStorage.setItem('btl-quality', quality) } catch {}
  applyQuality()
}
let playing = false, yaw = 0, pitch = .3, frames = 0, last = performance.now()
$('play').onclick = () => { playing = true; $('menu').hidden = true; $('loc').hidden = false }
addEventListener('resize', resize)
const input = createInput($('c'), $('stick'), $('knob'))
const hits = p => world.solids.some(b => p.x > b.min.x - .3 && p.x < b.max.x + .3 && p.z > b.min.z - .3 && p.z < b.max.z + .3)
const head = new THREE.Vector3(), dir = new THREE.Vector3(), hit = new THREE.Vector3(), ray = new THREE.Ray()
const timer = new THREE.Clock()

applyQuality()
renderer.setAnimationLoop(() => {
  const dt = Math.min(timer.getDelta(), .05)
  if (playing && innerWidth > innerHeight) {
    yaw -= input.lookX * .005; pitch = THREE.MathUtils.clamp(pitch + input.lookY * .004, 0, 1)
    const [x, y] = input.axis(), sin = Math.sin(yaw), cos = Math.cos(yaw)
    for (const [k, v] of [['x', x * cos + y * sin], ['z', y * cos - x * sin]]) {
      const old = player.position[k]; player.position[k] += v * 3 * dt
      if (hits(player.position)) player.position[k] = old
    }
    if (x || y) player.rotation.y = Math.atan2(x * cos + y * sin, y * cos - x * sin)
  }
  input.lookX = input.lookY = 0
  // kamera third-person, ditarik maju bila terhalang dinding/furnitur
  head.copy(player.position).y += .7
  dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
  ray.set(head, dir); let dist = 4
  for (const b of world.solids) if (ray.intersectBox(b, hit)) dist = Math.min(dist, Math.max(.4, head.distanceTo(hit) - .2))
  camera.position.copy(head).addScaledVector(dir, dist); camera.lookAt(head)
  Q[quality].fx ? composer.render(dt) : renderer.render(world.scene, camera)
  frames++
  const now = performance.now()
  if (now - last > 1000) { const f = frames * 1000 / (now - last); $('fps').textContent = `${f.toFixed(0)} FPS · ${(1000 / f).toFixed(1)} ms`; frames = 0; last = now }
})
window.__btl = { player }
