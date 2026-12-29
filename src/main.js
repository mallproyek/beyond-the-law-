import * as THREE from 'three'
import { EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, SMAAEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing'
import { createCourtroom } from './world.js'
import { createInput } from './input.js'
import * as game from './game.js'
import { createCharacter } from './characters.js'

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

const player = new THREE.Group(); player.position.set(0, 0, 7.5); world.scene.add(player)
const npcs = {}; let avatar
async function cast() {
  const spots = { raka: ['m', -1.2, 0, -.6, 0], sinta: ['f', 37, 0, 2.5, 2.4], dimas: ['m', 42.5, 0, 2, -2.4], judge: ['f', 0, .8, -7.15, 0] }
  avatar = await createCharacter('player', 'm'); avatar.rotation.y = Math.PI; player.add(avatar)
  for (const [id, [g, x, y, z, r]] of Object.entries(spots)) {
    const c = await createCharacter(id, g); c.position.set(x, y, z); c.rotation.y = r; c.home = r; world.scene.add(c); npcs[id] = c
  }
  npcs.judge.play('sit')
  $('play').disabled = $('cont').disabled = false; $('load').hidden = true
}
cast().catch(e => { console.error(e); $('load').textContent = 'Gagal memuat karakter: ' + e.message })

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
let near = null, seated = false
function place(office) {
  seated = false
  player.position.set(office ? 40 : 0, 0, office ? 4 : 7.5); yaw = 0
  world.sun.position.x = (office ? 40 : 0) + 5; world.sun.target.position.x = office ? 40 : 0
  $('loc').textContent = office ? 'TKP · Kantor Notaris' : 'Gedung Pengadilan · Ruang Sidang'
}
function toggleSit() {
  seated = !seated
  player.position.set(-3, 0, seated ? -.8 : .15); if (seated) avatar.rotation.y = Math.PI
}
function start() { playing = true; $('menu').hidden = true; $('loc').hidden = $('bar').hidden = false; place(true) }
$('play').onclick = () => { game.reset(); start() }
$('cont').onclick = async () => { await game.load(); start() }
game.load().then(ok => { $('cont').hidden = !ok })
$('travel').onclick = () => place(player.position.x < 20)
$('board').onclick = () => game.board()
$('act').onclick = () => near.sit ? toggleSit() : near.talk ? game.talk(near.talk) : near.ev ? game.collect(near.ev) : game.trial()
addEventListener('resize', resize)
const input = createInput($('c'), $('stick'), $('knob'))
const hits = p => world.solids.some(b => p.x > b.min.x - .3 && p.x < b.max.x + .3 && p.z > b.min.z - .3 && p.z < b.max.z + .3)
const head = new THREE.Vector3(), dir = new THREE.Vector3(), hit = new THREE.Vector3(), ray = new THREE.Ray()
const timer = new THREE.Clock()

applyQuality()
renderer.setAnimationLoop(() => {
  const dt = Math.min(timer.getDelta(), .05)
  const far = p => Math.hypot(p.x - player.position.x, p.z - player.position.z)
  near = playing && world.points.filter(p => far(p) < 1.8).sort((a, b) => far(a) - far(b))[0]
  $('act').hidden = !near || !$('panel').hidden
  if (near) $('act').textContent = near.sit && seated ? 'Berdiri' : near.label
  if (playing && !seated && $('panel').hidden && innerWidth > innerHeight) {
    yaw -= input.lookX * .005; pitch = THREE.MathUtils.clamp(pitch + input.lookY * .004, 0, 1)
    const [x, y] = input.axis(), sin = Math.sin(yaw), cos = Math.cos(yaw)
    for (const [k, v] of [['x', x * cos + y * sin], ['z', y * cos - x * sin]]) {
      const old = player.position[k]; player.position[k] += v * (input.run() ? 4.5 : 2) * dt
      if (hits(player.position)) player.position[k] = old
    }
    if (x || y) avatar.rotation.y = Math.atan2(x * cos + y * sin, y * cos - x * sin)
  }
  input.lookX = input.lookY = 0
  if (avatar) {
    const [x, y] = input.axis()
    avatar.play(seated ? 'sit' : playing && $('panel').hidden && (x || y) ? (input.run() ? 'run' : 'walk') : 'idle'); avatar.update(dt)
    for (const [id, c] of Object.entries(npcs)) {
      if (id !== 'judge') {
        const close = near?.talk === id
        c.rotation.y = close ? Math.atan2(player.position.x - c.position.x, player.position.z - c.position.z) : c.home
        c.play(close && !$('panel').hidden ? 'talk' : 'idle')
      }
      c.update(dt)
    }
  }
  // kamera third-person, ditarik maju bila terhalang dinding/furnitur
  head.copy(player.position).y += 1.55
  dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
  ray.set(head, dir); let dist = 4
  for (const b of world.solids) if (ray.intersectBox(b, hit)) dist = Math.min(dist, Math.max(.4, head.distanceTo(hit) - .2))
  camera.position.copy(head).addScaledVector(dir, dist); camera.lookAt(head)
  Q[quality].fx ? composer.render(dt) : renderer.render(world.scene, camera)
  frames++
  const now = performance.now()
  if (now - last > 1000) { const f = frames * 1000 / (now - last); $('fps').textContent = `${f.toFixed(0)} FPS · ${(1000 / f).toFixed(1)} ms`; frames = 0; last = now }
})
window.__btl = { player, npcs, points: world.points }
