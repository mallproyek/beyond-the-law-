export const EV = {
  log: ['Log pintu akses', 'Kartu Raka keluar 21:02. Kartu manajer Dimas masuk 21:38.'],
  brankas: ['Brankas utuh', 'Dibuka dengan kunci, tanpa bekas congkel.'],
  struk: ['Struk minimarket', 'Atas nama member Raka, 21:40, 3 km dari kantor.'],
  sinta: ['Kesaksian Sinta', '"Saya lihat Raka di depan brankas pukul 21:40."'],
  dimas: ['Kesaksian Dimas', '"Saya di rumah sejak jam tujuh malam."']
}
export const LINKS = { 'sinta+struk': 'Raka tidak mungkin di dua tempat pukul 21:40.', 'dimas+log': 'Dimas mengaku di rumah, tetapi kartunya masuk 21:38.' }
export const PEOPLE = {
  raka: { name: 'Raka (terdakwa, satpam)', talk: [
    ['Ceritakan pelan-pelan, saya di pihak Anda.', 'Saya pulang jam sembilan, mampir minimarket. Struknya masih ada, ini.', 'struk', 1],
    ['Mengaku saja, Anda yang ambil uangnya?', 'Kalau Bapak/Ibu sendiri tidak percaya, saya diam saja.', null, -1]] },
  sinta: { name: 'Sinta (saksi, petugas kebersihan)', talk: [['Apa yang Anda lihat malam itu?', 'Pukul 21:40 saya lihat Raka di depan brankas. Saya yakin.', 'sinta', 0]] },
  dimas: { name: 'Dimas (manajer)', talk: [['Di mana Anda malam itu?', 'Di rumah sejak jam tujuh. Tanya saja siapa pun.', 'dimas', 0]] }
}
export const TRIAL = [
  ['Sinta bersaksi: "Pukul 21:40 Raka ada di depan brankas."', 'struk'],
  ['Dimas bersaksi: "Saya tidak ke kantor malam itu."', 'log']
]
export function verdict(proven, mistakes, closing) {
  if (proven === 2 && mistakes < 3 && closing) return ['TIDAK BERSALAH', 'Alibi Raka terbukti dan kebohongan Dimas terungkap.']
  if (proven >= 1 && mistakes < 3) return ['BUKTI TIDAK CUKUP', 'Raka bebas, tetapi pelaku sebenarnya belum terungkap.']
  return ['BERSALAH', 'Pembelaan gagal menggoyahkan dakwaan.']
}
