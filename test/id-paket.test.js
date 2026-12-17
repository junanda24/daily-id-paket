import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  deteksiResi,
  ekstrakResi,
  normalisasiResi,
  urlTracking,
  beratVolumetrik,
  bulatkanTagih,
  beratTagih,
  saranHematDimensi,
  bandingkanKurir,
} from '../src/index.js';

// --- deteksi resi: contoh pola terdokumentasi ---
const CONTOH = [
  ['SPXID012345678901', 'spx'],
  ['JP7417965180', 'jnt'],
  ['JD0119684361', 'jnt'],
  ['060300353623224', 'jne'],
  ['TJE1552766682341', 'jne'],
  ['JNAP-0061460488', 'jne'],
  ['000826314800', 'sicepat'],
  ['99LP167454765792', 'lion'],
  ['IDD127634401202', 'idexpress'],
  ['IDS005531123450', 'idexpress'],
  ['P2290104376000', 'pos'],
  ['LXAD-123456789', 'lazada'],
];

for (const [resi, kurir] of CONTOH) {
  test(`deteksi ${resi} -> ${kurir}`, () => {
    const d = deteksiResi(resi);
    assert.equal(d.best.kurir, kurir);
    assert.ok(d.best.confidence >= 0.75, `confidence ${d.best.confidence}`);
  });
}

test('normalisasi: spasi dan huruf kecil dirapikan', () => {
  assert.equal(normalisasiResi(' jp7417 965180 '), 'JP7417965180');
  assert.equal(deteksiResi('spxid012345678901').best.kurir, 'spx');
});

test('12 digit berawalan 00: SiCepat teratas tapi ambigu (J&T Cargo juga 12)', () => {
  const d = deteksiResi('002756468653');
  assert.equal(d.best.kurir, 'sicepat');
  assert.equal(d.ambiguous, false); // 0,85 vs 0,60 — selisih cukup
  const polos = deteksiResi('123456789012');
  assert.equal(polos.ambiguous, true); // 0,60 vs 0,55 — tumpang tindih
  assert.ok(polos.candidates.length >= 2);
});

test('14 digit angka -> AnterAja', () => {
  assert.equal(deteksiResi('12345678901234').best.kurir, 'anteraja');
});

test('bukan resi -> best null', () => {
  assert.equal(deteksiResi('halo').best, null);
  assert.deepEqual(deteksiResi('halo').candidates, []);
});

test('deteksiResi menolak non-string', () => {
  assert.throws(() => deteksiResi(123), TypeError);
});

// --- ekstrak dari teks ---
test('ekstrak resi dari chat, nomor HP tidak ikut', () => {
  const hasil = ekstrakResi(
    'kak resinya JP7417965180 ya, HP saya 081234567890, total Rp150000',
  );
  assert.equal(hasil.length, 1);
  assert.equal(hasil[0].resi, 'JP7417965180');
  assert.equal(hasil[0].best.kurir, 'jnt');
});

test('ekstrak banyak resi, duplikat dibuang', () => {
  const hasil = ekstrakResi(
    'paket 1 SPXID012345678901, paket 2 99LP167454765792, ulangi SPXID012345678901',
  );
  assert.deepEqual(hasil.map((h) => h.best.kurir), ['spx', 'lion']);
});

test('teks tanpa resi -> kosong', () => {
  assert.deepEqual(ekstrakResi('besok kirim ya kak, makasih'), []);
});

test('urlTracking resmi + kurir asing ditolak', () => {
  assert.match(urlTracking('jne'), /jne\.co\.id/);
  assert.throws(() => urlTracking('dhl'), RangeError);
});

// --- berat ---
test('volumetrik: 30x20x20 / 6000 = 2 kg', () => {
  assert.equal(beratVolumetrik({ panjang: 30, lebar: 20, tinggi: 20 }), 2);
});

test('volumetrik JNE Trucking pembagi 5000 lebih berat', () => {
  const reg = beratVolumetrik({ panjang: 40, lebar: 40, tinggi: 25, kurir: 'jne' });
  const jtr = beratVolumetrik({ panjang: 40, lebar: 40, tinggi: 25, kurir: 'jne-jtr' });
  assert.ok(jtr > reg);
  assert.equal(jtr, 8);
});

test('pembulatan toleransi 0,3 kg', () => {
  assert.equal(bulatkanTagih(1.3), 1);
  assert.equal(bulatkanTagih(1.31), 2);
  assert.equal(bulatkanTagih(0.2), 1);
  assert.equal(bulatkanTagih(2), 2);
  assert.equal(bulatkanTagih(6.67), 7);
});

test('boneka jumbo 40x40x25 aktual 2kg -> tagih 7kg basis volumetrik', () => {
  const t = beratTagih({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25, kurir: 'jnt' });
  assert.ok(Math.abs(t.volumetrikKg - 6.6667) < 0.001);
  assert.equal(t.dibulatkanKg, 7);
  assert.equal(t.basis, 'volumetrik');
});

test('paket padat kecil -> basis aktual', () => {
  const t = beratTagih({ beratKg: 3, panjang: 10, lebar: 10, tinggi: 10 });
  assert.equal(t.basis, 'aktual');
  assert.equal(t.dibulatkanKg, 3);
});

test('input berat tidak valid ditolak', () => {
  assert.throws(() => beratTagih({ beratKg: 0, panjang: 1, lebar: 1, tinggi: 1 }), RangeError);
  assert.throws(() => beratVolumetrik({ panjang: -1, lebar: 1, tinggi: 1 }), RangeError);
  assert.throws(
    () => beratTagih({ beratKg: 1, panjang: 1, lebar: 1, tinggi: 1, kurir: 'idexpress' }),
    /tidak terverifikasi/,
  );
});

// --- saran hemat ---
test('saran hemat: kurangi tinggi 25 -> 23,6 cm turun ke 6 kg', () => {
  const s = saranHematDimensi({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25, kurir: 'jnt' });
  assert.equal(s.bisa, true);
  assert.equal(s.sisi, 'tinggi');
  assert.equal(s.jadiCm, 23.6);
  assert.equal(s.bracketBaruKg, 6);
  // Buktikan: dimensi baru benar-benar turun bracket.
  const baru = beratTagih({ beratKg: 2, panjang: 40, lebar: 40, tinggi: s.jadiCm, kurir: 'jnt' });
  assert.equal(baru.dibulatkanKg, 6);
});

test('saran hemat: basis aktual tidak bisa ditolong dimensi', () => {
  const s = saranHematDimensi({ beratKg: 5, panjang: 10, lebar: 10, tinggi: 10 });
  assert.equal(s.bisa, false);
  assert.match(s.alasan, /timbangan/);
});

test('saran hemat: sudah 1 kg tidak perlu', () => {
  const s = saranHematDimensi({ beratKg: 0.5, panjang: 20, lebar: 15, tinggi: 10 });
  assert.equal(s.bisa, false);
});

// --- banding ---
test('banding antar kurir terurut, JTR paling berat', () => {
  const hasil = bandingkanKurir({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25 });
  assert.ok(hasil.length >= 7);
  assert.equal(hasil[hasil.length - 1].kurir, 'jne-jtr');
  assert.equal(hasil[hasil.length - 1].dibulatkanKg, 8);
  for (let i = 1; i < hasil.length; i++) {
    assert.ok(hasil[i].dibulatkanKg >= hasil[i - 1].dibulatkanKg);
  }
});
