# Design — id-paket

## Stack
Node ≥ 18, ESM murni, zero dependency, `node --test`. Type definitions
`index.d.ts` ditulis tangan. CLI di `bin/id-paket.js`.

## Struktur (feature-based, per ARCHITECTURE.md)
```
src/
  kurir.js    # DATA: tabel kurir (pola resi, pembagi, URL tracking) — satu sumber kebenaran
  resi.js     # deteksi + normalisasi + ekstrak dari teks
  berat.js    # volumetrik, tagih, pembulatan toleransi, saran hemat, banding
  index.js    # permukaan publik (re-export)
bin/id-paket.js  # CLI tipis: parse argumen → panggil src → format
test/id-paket.test.js
```
Tidak ada state persisten; semua fungsi murni (keranjang: tidak ada state —
input → output). Tidak ada API/backend, jadi konvensi REST/RFC 9457 tidak
berlaku. Error input tidak valid = `TypeError`/`RangeError` dengan pesan
Bahasa Indonesia yang menyebut nilai pelanggarnya.

## Keputusan kunci
- **Skor keyakinan, bukan vonis.** Pola angka polos tumpang tindih antar
  kurir; API mengembalikan semua kandidat + `ambiguous` bila selisih dua
  teratas < 0,15. Kejujuran > sok pintar.
- **Pola hanya yang terdokumentasi.** Ninja/TIKI tidak dimasukkan karena
  pola resinya tidak terverifikasi dari sumber riset 2026-12-18.
- **Pembagi per kurir dari Everpro/Mengantar/KastaKilat**: 6000 umum,
  JNE Trucking (JTR) 5000 sebagai entri layanan terpisah `jne-jtr`.
- **Pembulatan toleransi 0,3 kg** (Mengantar/Everpro): fraksi ≤ 0,30 turun,
  > 0,30 naik, minimum 1 kg.
- **Saran hemat**: target volume = (bracket−1 + 0,30) × pembagi; untuk tiap
  sisi hitung batas maksimumnya, pilih pengurangan cm terkecil yang masih
  masuk akal (sisi hasil ≥ 1 cm).
- **Ekstrak teks**: tokenisasi alfanumerik+dash, normalisasi, deteksi;
  token berawalan `08` sepanjang 10–13 digit dibuang (nomor HP), begitu
  juga token murni angka < 10 digit.
- **Tracking URL** = halaman resmi kurir (resi ditempel manual di sana);
  tidak mengarang parameter query yang belum terverifikasi.

## Animasi/interaksi
Tidak berlaku (library + CLI). Delight-nya di CLI: output ringkas berbahasa
manusia + mode `--json` untuk mesin.
