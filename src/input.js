// Sentuh kiri = joystick, sentuh kanan = putar kamera; WASD untuk tes di PC
export function createInput(el, stick, knob) {
  const s = { x: 0, y: 0, lookX: 0, lookY: 0 }, keys = new Set()
  let move = null, look = null
  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId)
    if (e.clientX < innerWidth / 2 && !move) {
      move = { id: e.pointerId, x: e.clientX, y: e.clientY }
      Object.assign(stick.style, { left: e.clientX + 'px', top: e.clientY + 'px' }); stick.hidden = false
    } else if (!look) look = { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  el.addEventListener('pointermove', e => {
    if (e.pointerId === move?.id) {
      let x = (e.clientX - move.x) / 55, y = (e.clientY - move.y) / 55
      const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l }
      s.x = l < .12 ? 0 : x; s.y = l < .12 ? 0 : y
      knob.style.transform = `translate(${x * 40}px,${y * 40}px)`
    } else if (e.pointerId === look?.id) {
      s.lookX += e.clientX - look.x; s.lookY += e.clientY - look.y
      look.x = e.clientX; look.y = e.clientY
    }
  })
  const end = e => {
    if (e.pointerId === move?.id) { move = null; s.x = s.y = 0; stick.hidden = true; knob.style.transform = '' }
    if (e.pointerId === look?.id) look = null
  }
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end)
  addEventListener('keydown', e => keys.add(e.code)); addEventListener('keyup', e => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())
  s.axis = () => {
    const x = s.x + keys.has('KeyD') - keys.has('KeyA'), y = s.y + keys.has('KeyS') - keys.has('KeyW')
    const l = Math.max(1, Math.hypot(x, y)); return [x / l, y / l]
  }
  s.run = () => keys.has('ShiftLeft') || Math.hypot(s.x, s.y) > .98
  return s
}
