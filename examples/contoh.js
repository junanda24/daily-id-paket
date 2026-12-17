import { deteksiResi, ekstrakResi, beratTagih, saranHematDimensi } from '../src/index.js';

// 1. Resi tanpa nama kurir? Deteksi.
console.log(deteksiResi('JP7417965180').best);
// { kurir: 'jnt', nama: 'J&T Express', confidence: 0.95, ... }

// 2. Chat WA dari seller, resinya nyempil di kalimat.
const chat = 'kak paketnya sudah dikirim ya, resi SPXID012345678901 ditunggu 🙏';
console.log(ekstrakResi(chat).map((d) => `${d.resi} (${d.best.nama})`));

// 3. Boneka jumbo: timbangan 2 kg, ditagih 7 kg. Kenapa?
console.log(beratTagih({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25, kurir: 'jnt' }));

// 4. Dan cara berhenti nombok: kecilkan kardusnya segini.
console.log(saranHematDimensi({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25, kurir: 'jnt' }));
