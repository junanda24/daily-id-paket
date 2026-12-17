#!/usr/bin/env node
import {
  deteksiResi,
  ekstrakResi,
  beratTagih,
  saranHematDimensi,
  bandingkanKurir,
} from '../src/index.js';

const BANTUAN = `id-paket — mesin paket Indonesia

Pakai:
  id-paket resi <nomor-resi>            deteksi kurir dari resi
  id-paket scan "<teks chat>"           temukan resi di dalam teks
  id-paket berat <PxLxT> <kg> [kurir]   berat volumetrik & tagih + saran hemat
  id-paket banding <PxLxT> <kg>         banding berat tagih antar kurir
  id-paket --help                       bantuan ini

Tambahkan --json di perintah mana pun untuk keluaran mesin.
Contoh:
  id-paket resi JP7417965180
  id-paket scan "kak resinya SPXID012345678901 ya"
  id-paket berat 40x40x25 2 jnt
  id-paket banding 40x40x25 2`;

const args = process.argv.slice(2);
const json = args.includes('--json');
const [perintah, ...sisa] = args.filter((a) => a !== '--json');

function keluarkan(data, teks) {
  console.log(json ? JSON.stringify(data, null, 2) : teks);
}

function parseDimensi(s) {
  const m = /^(\d+(?:[.,]\d+)?)x(\d+(?:[.,]\d+)?)x(\d+(?:[.,]\d+)?)$/i.exec(s ?? '');
  if (!m) throw new Error(`dimensi harus format PxLxT (cm), mis. 40x40x25 — dapat: ${s}`);
  const [panjang, lebar, tinggi] = m.slice(1).map((v) => Number(v.replace(',', '.')));
  return { panjang, lebar, tinggi };
}

function parseKg(s) {
  const kg = Number(String(s ?? '').replace(',', '.').replace(/kg$/i, ''));
  if (!Number.isFinite(kg) || kg <= 0) throw new Error(`berat harus angka kg > 0 — dapat: ${s}`);
  return kg;
}

const fmt = (n) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });

try {
  if (!perintah || perintah === '--help' || perintah === '-h') {
    console.log(BANTUAN);
  } else if (perintah === 'resi') {
    if (!sisa[0]) throw new Error('isi nomor resinya: id-paket resi <nomor-resi>');
    const d = deteksiResi(sisa[0]);
    const teks = d.best
      ? [
          `${d.resi} → kemungkinan besar ${d.best.nama} (keyakinan ${Math.round(d.best.confidence * 100)}%, ${d.best.alasan})`,
          ...d.candidates.slice(1).map(
            (c) => `  alternatif: ${c.nama} (${Math.round(c.confidence * 100)}%, ${c.alasan})`,
          ),
          d.ambiguous ? '  catatan: pola ini tumpang tindih antar kurir, jangan vonis dulu.' : null,
          d.best.tracking ? `  tracking resmi: ${d.best.tracking}` : null,
        ]
          .filter(Boolean)
          .join('\n')
      : `${d.resi} → tidak dikenali sebagai resi kurir mana pun yang dikenal.`;
    keluarkan(d, teks);
  } else if (perintah === 'scan') {
    if (!sisa.length) throw new Error('isi teksnya: id-paket scan "<teks chat>"');
    const hasil = ekstrakResi(sisa.join(' '));
    const teks = hasil.length
      ? hasil
          .map((d) => `${d.resi} → ${d.best.nama} (${Math.round(d.best.confidence * 100)}%)`)
          .join('\n')
      : 'Tidak ada resi ditemukan di teks itu.';
    keluarkan(hasil, teks);
  } else if (perintah === 'berat') {
    const dimensi = parseDimensi(sisa[0]);
    const beratKg = parseKg(sisa[1]);
    const kurir = sisa[2] ?? 'jnt';
    const tagih = beratTagih({ beratKg, ...dimensi, kurir });
    const saran = saranHematDimensi({ beratKg, ...dimensi, kurir });
    const teks = [
      `Paket ${sisa[0]} cm, timbangan ${fmt(beratKg)} kg, kurir ${kurir} (pembagi ${tagih.pembagi})`,
      `  volumetrik : ${fmt(tagih.volumetrikKg)} kg`,
      `  tertagih   : ${fmt(tagih.tertagihKg)} kg (basis ${tagih.basis}) → dibulatkan ${tagih.dibulatkanKg} kg`,
      saran.bisa
        ? `  hemat: kurangi ${saran.sisi} dari ${fmt(saran.dariCm)} cm jadi ≤ ${fmt(saran.jadiCm)} cm → turun ke ${saran.bracketBaruKg} kg`
        : `  saran: ${saran.alasan}`,
    ].join('\n');
    keluarkan({ tagih, saran }, teks);
  } else if (perintah === 'banding') {
    const dimensi = parseDimensi(sisa[0]);
    const beratKg = parseKg(sisa[1]);
    const hasil = bandingkanKurir({ beratKg, ...dimensi });
    const teks = hasil
      .map(
        (h) =>
          `${h.nama.padEnd(18)} pembagi ${h.pembagi}  volumetrik ${fmt(h.volumetrikKg)} kg  → tagih ${h.dibulatkanKg} kg`,
      )
      .join('\n');
    keluarkan(hasil, teks);
  } else {
    throw new Error(`perintah tidak dikenal: ${perintah}\n\n${BANTUAN}`);
  }
} catch (err) {
  console.error(`id-paket: ${err.message}`);
  process.exit(1);
}
