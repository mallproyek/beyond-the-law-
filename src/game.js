import { EV, LINKS, PEOPLE, TRIAL, verdict } from './case.js'
const fresh = () => ({ v: 1, found: [], links: [], asked: [], trust: 0, verdict: null })
export let state = fresh()
const $ = id => document.getElementById(id)

const db = () => new Promise((ok, no) => { const r = indexedDB.open('btl', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
export async function save() { try { (await db()).transaction('s', 'readwrite').objectStore('s').put(state, 'slot') } catch (e) { console.warn(e) } }
export async function load() {
  try {
    const d = await db()
    const s = await new Promise(ok => { const r = d.transaction('s').objectStore('s').get('slot'); r.onsuccess = () => ok(r.result); r.onerror = () => ok() })
    if (s?.v === 1 && Array.isArray(s.found)) { state = s; return true }
  } catch (e) { console.warn(e) }
  return false
}
export const reset = () => { state = fresh(); save() }

export const close = () => { $('panel').hidden = true }
function show(title, text, options = [], exit = true) {
  $('title').textContent = title; $('text').textContent = text
  $('opts').replaceChildren(...[...options, ...(exit ? [['Tutup', close]] : [])].map(([label, fn]) => {
    const b = document.createElement('button'); b.textContent = label; b.onclick = fn; return b
  }))
  $('panel').hidden = false
}
export function collect(id) {
  if (!state.found.includes(id)) state.found.push(id)
  save(); show('Bukti: ' + EV[id][0], EV[id][1])
}
export function talk(id) {
  const p = PEOPLE[id]
  show(p.name, 'Apa yang ingin Anda tanyakan?', p.talk.map(([q, a, ev, trust]) => [q, () => {
    const key = id + q
    if (!state.asked.includes(key)) { state.asked.push(key); state.trust += trust }
    // Raka hanya menyerahkan struk bila kepercayaannya tidak negatif
    const given = ev && (id !== 'raka' || state.trust >= 0)
    if (given && !state.found.includes(ev)) state.found.push(ev)
    save()
    show(p.name, ev === 'struk' && !given ? 'Saya belum percaya pada Anda. (Ulangi dari menu: Kasus Baru)' : a, [['Tanya lagi', () => talk(id)]])
  }]))
}
export function board(first) {
  const notes = state.links.map(k => '• ' + LINKS[k]).join('\n')
  show('Papan Bukti', (first ? `Hubungkan "${EV[first][0]}" dengan…` : 'Pilih dua bukti yang bertentangan.') + '\n' + notes,
    state.found.filter(i => i !== first).map(i => [EV[i][0], () => {
      if (!first) return board(i)
      const k = [first, i].sort().join('+')
      if (!LINKS[k]) return show('Papan Bukti', 'Tidak ada kontradiksi di antara keduanya.', [['Coba lagi', () => board()]])
      if (!state.links.includes(k)) state.links.push(k)
      save(); board()
    }]))
}
export function trial(step = 0, proven = 0, mistakes = 0) {
  if (!state.found.length) return show('Sidang', 'Anda belum punya bukti. Selidiki TKP dulu.')
  if (step < TRIAL.length) {
    const [line, answer] = TRIAL[step]
    return show(`Pemeriksaan silang ${step + 1}/2`, `${line}\nKesalahan: ${mistakes}/3`, [
      ...state.found.map(i => ['Keberatan: ' + EV[i][0], () => {
        if (i === answer) trial(step + 1, proven + 1, mistakes)
        else if (mistakes >= 2) finish(proven, 3, false)
        else show('Hakim', 'Keberatan ditolak. Bukti itu tidak membantah kesaksian.', [['Lanjut', () => trial(step, proven, mistakes + 1)]], false)
      }]),
      ['Tidak ada pertanyaan', () => trial(step + 1, proven, mistakes)]])
  }
  show('Pembelaan penutup', 'Apa kesimpulan Anda?', [
    ['Pemegang akses lain ada di lokasi saat kejadian', () => finish(proven, mistakes, true)],
    ['Terdakwa orang baik, mohon dibebaskan', () => finish(proven, mistakes, false)]], false)
}
function finish(proven, mistakes, closing) {
  const [v, why] = verdict(proven, mistakes, closing)
  state.verdict = v; save()
  show('PUTUSAN: ' + v, why, [['Ulangi sidang', () => trial()]])
}
