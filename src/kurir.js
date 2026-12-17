// Tabel kurir Indonesia: pola resi, pembagi volumetrik, halaman tracking resmi.
//
// Pola diambil dari contoh resi terdokumentasi (Biteship, Mekari Desty,
// SerbaPintas, cekcargo — riset 2026-12-18). Pembagi volumetrik dari
// Everpro/Mengantar/KastaKilat. Kurir yang polanya tidak terverifikasi
// (Ninja Xpress, TIKI) sengaja tidak dimasukkan daripada mengarang.
//
// confidence = seberapa khas pola itu. Awalan unik (SPXID, 99LP, IDD) tinggi;
// deretan angka polos yang tumpang tindih antar kurir rendah — deteksi
// mengembalikan semua kandidat, bukan vonis tunggal.

export const KURIR = [
  {
    id: 'spx',
    nama: 'Shopee Express',
    pembagi: 6000,
    tracking: 'https://spx.co.id',
    pola: [
      { regex: /^SPXID\d{12}$/, confidence: 0.99, alasan: 'awalan SPXID + 12 digit' },
      { regex: /^ID\d{12}$/, confidence: 0.65, alasan: 'ID + 12 digit (format SPX reguler)' },
    ],
  },
  {
    id: 'jnt',
    nama: 'J&T Express',
    pembagi: 6000,
    tracking: 'https://www.jet.co.id/index/query/gzquery.html',
    pola: [
      { regex: /^J[PDOT]\d{10}$/, confidence: 0.95, alasan: 'awalan JP/JD/JO/JT + 10 digit' },
      { regex: /^\d{10}$/, confidence: 0.55, alasan: '10 digit angka (format lama J&T)' },
    ],
  },
  {
    id: 'jnt-cargo',
    nama: 'J&T Cargo',
    pembagi: 6000,
    tracking: null,
    pola: [
      { regex: /^\d{12}$/, confidence: 0.55, alasan: '12 digit angka (format J&T Cargo)' },
    ],
  },
  {
    id: 'jne',
    nama: 'JNE',
    pembagi: 6000,
    tracking: 'https://www.jne.co.id/id/tracking/trace',
    pola: [
      { regex: /^JNAP-?\d{10}$/, confidence: 0.9, alasan: 'awalan JNAP (JNE OKE)' },
      { regex: /^[A-Z]{3}\d{13}$/, confidence: 0.75, alasan: '3 huruf + 13 digit (mis. TJE…)' },
      { regex: /^\d{15,16}$/, confidence: 0.8, alasan: '15–16 digit angka (format terbaru JNE)' },
    ],
  },
  {
    id: 'jne-jtr',
    nama: 'JNE Trucking (JTR)',
    pembagi: 5000,
    tracking: 'https://www.jne.co.id/id/tracking/trace',
    pola: [], // resinya sama dengan JNE; entri ini untuk hitung berat kargo
  },
  {
    id: 'sicepat',
    nama: 'SiCepat',
    pembagi: 6000,
    tracking: 'https://www.sicepat.com/checkAwb',
    pola: [
      { regex: /^00\d{10}$/, confidence: 0.85, alasan: '12 digit berawalan 00' },
      { regex: /^\d{12}$/, confidence: 0.6, alasan: '12 digit angka' },
    ],
  },
  {
    id: 'anteraja',
    nama: 'AnterAja',
    pembagi: 6000,
    tracking: 'https://anteraja.id/tracking',
    pola: [
      { regex: /^\d{14}$/, confidence: 0.7, alasan: '14 digit angka' },
      { regex: /^000\d{10}$/, confidence: 0.6, alasan: '13 digit berawalan 000' },
    ],
  },
  {
    id: 'lion',
    nama: 'Lion Parcel',
    pembagi: 6000,
    tracking: 'https://lionparcel.com',
    pola: [
      { regex: /^\d{2}LP\d{12}$/, confidence: 0.95, alasan: '2 digit + LP + 12 digit (mis. 99LP…)' },
    ],
  },
  {
    id: 'idexpress',
    nama: 'ID Express',
    pembagi: null, // pembagi tidak terverifikasi dari sumber riset
    tracking: 'https://idexpress.com',
    pola: [
      { regex: /^ID[DS]\d{12}$/, confidence: 0.95, alasan: 'awalan IDD/IDS + 12 digit' },
    ],
  },
  {
    id: 'pos',
    nama: 'Pos Indonesia',
    pembagi: 6000,
    tracking: 'https://www.posindonesia.co.id/id/tracking',
    pola: [
      { regex: /^[A-Z]\d{13}$/, confidence: 0.85, alasan: '1 huruf + 13 digit (mis. P229…)' },
    ],
  },
  {
    id: 'lazada',
    nama: 'Lazada Express',
    pembagi: null,
    tracking: null,
    pola: [
      { regex: /^LXAD-?\d{6,}$/, confidence: 0.9, alasan: 'awalan LXAD' },
    ],
  },
  {
    id: 'wahana',
    nama: 'Wahana',
    pembagi: null,
    tracking: 'https://www.wahana.com',
    pola: [
      { regex: /^[A-Z0-9]{8}$/, confidence: 0.35, alasan: '8 karakter alfanumerik (pola lemah)' },
    ],
  },
];

export function kurirById(id) {
  return KURIR.find((k) => k.id === id) ?? null;
}
