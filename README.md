# id-paket

Mesin paket Indonesia untuk developer e-commerce dan seller: deteksi kurir
dari nomor resi, ekstrak resi dari teks chat berantakan, hitung berat
volumetrik & berat tagih per kurir, dan — yang paling menyelamatkan dompet —
saran mengecilkan kardus supaya turun satu bracket kilogram.

Zero dependency. Node ≥ 18. ESM + type definitions.

## Kenapa dibuat

Dua kejadian yang dialami semua seller Indonesia:

1. Pembeli dikirimi nomor resi tanpa nama kurirnya. `JP7417965180` itu kurir
   apa? `SPXID…`? `99LP…`? Library ini menjawabnya dari pola resinya —
   lengkap dengan skor keyakinan, karena pola angka polos memang tumpang
   tindih antar kurir dan sok yakin itu berbahaya.
2. Boneka jumbo timbangannya 2 kg, tapi ongkirnya ditagih 7 kg. Itu berat
   volumetrik. Library ini menghitungnya per kurir (pembagi 6000, JNE
   Trucking 5000), menerapkan toleransi pembulatan 0,3 kg yang dipakai
   ekspedisi, lalu memberi tahu: *kurangi tinggi kardus dari 25 cm jadi
   23,6 cm, tagihannya turun ke 6 kg.*

## Install

Belum dipublish ke npm registry. Install dari GitHub:

```bash
npm i github:junanda24/daily-id-paket
```

## Pakai

```js
import {
  deteksiResi,
  ekstrakResi,
  beratTagih,
  saranHematDimensi,
  bandingkanKurir,
} from 'id-paket';

// 1. Resi ini kurir apa?
deteksiResi('JP7417965180').best;
// { kurir: 'jnt', nama: 'J&T Express', confidence: 0.95,
//   alasan: 'awalan JP/JD/JO/JT + 10 digit', tracking: 'https://…' }

// Pola ambigu dijawab jujur, bukan divonis:
deteksiResi('123456789012');
// best SiCepat 0.60, candidates juga ada J&T Cargo 0.55, ambiguous: true

// 2. Resi nyempil di chat WA? Ambil. Nomor HP tidak ikut keambil.
ekstrakResi('kak resinya SPXID012345678901 ya, HP saya 081234567890');
// [ { resi: 'SPXID012345678901', best: { kurir: 'spx', … }, … } ]

// 3. Berat yang benar-benar ditagih
beratTagih({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25, kurir: 'jnt' });
// { volumetrikKg: 6.667, tertagihKg: 6.667, dibulatkanKg: 7, basis: 'volumetrik', … }

// 4. Cara berhenti nombok
saranHematDimensi({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25, kurir: 'jnt' });
// { bisa: true, sisi: 'tinggi', dariCm: 25, jadiCm: 23.6,
//   bracketSekarangKg: 7, bracketBaruKg: 6, … }

// 5. Paket yang sama, kurir mana yang bracketnya paling ringan?
bandingkanKurir({ beratKg: 2, panjang: 40, lebar: 40, tinggi: 25 });
```

### CLI

```bash
npx id-paket resi JP7417965180
npx id-paket scan "kak resinya SPXID012345678901 ya"
npx id-paket berat 40x40x25 2 jnt
npx id-paket banding 40x40x25 2
npx id-paket berat 40x40x25 2 jnt --json
```

## API

| Fungsi | Keterangan |
| --- | --- |
| `deteksiResi(resi)` | `{ resi, best, candidates, ambiguous }` — kandidat terurut keyakinan |
| `ekstrakResi(teks)` | semua resi di teks bebas; nomor HP 08xx disaring |
| `normalisasiResi(resi)` | huruf besar, spasi dibuang |
| `urlTracking(kurirId)` | URL halaman tracking resmi kurir |
| `beratVolumetrik({panjang, lebar, tinggi, kurir?, pembagi?})` | kg volumetrik |
| `beratTagih({beratKg, panjang, lebar, tinggi, kurir?, pembagi?})` | aktual vs volumetrik, pembulatan toleransi 0,3 kg |
| `bulatkanTagih(kg)` | fraksi ≤ 0,30 turun, di atasnya naik, minimum 1 |
| `saranHematDimensi(opsi)` | pengurangan sisi terkecil untuk turun bracket |
| `bandingkanKurir(opsi)` | berat tagih di semua kurir ber-pembagi terverifikasi |
| `KURIR` / `kurirById(id)` | tabel data kurir (pola, pembagi, tracking) |

Kurir yang dikenal: Shopee Express (`spx`), J&T Express (`jnt`), J&T Cargo
(`jnt-cargo`), JNE (`jne`), JNE Trucking (`jne-jtr`), SiCepat (`sicepat`),
AnterAja (`anteraja`), Lion Parcel (`lion`), ID Express (`idexpress`),
Pos Indonesia (`pos`), Lazada Express (`lazada`), Wahana (`wahana`).

## Data & kejujuran

- Pola resi dari contoh terdokumentasi publik (Biteship, Mekari Desty,
  SerbaPintas, cekcargo) yang diriset 2026-12-18. Kurir yang polanya tidak
  terverifikasi (Ninja Xpress, TIKI) **tidak** dimasukkan.
- Pembagi volumetrik: 6000 untuk layanan reguler (J&T, SiCepat, AnterAja,
  SPX, Pos, Lion, JNE non-trucking), 5000 untuk JNE Trucking — per
  Everpro/Mengantar/KastaKilat. Pembagi ID Express/Lazada/Wahana tidak
  terverifikasi, jadi `beratTagih` untuk kurir itu melempar error kecuali
  kamu isi `pembagi` manual. Lebih baik error daripada angka karangan.
- Toleransi pembulatan 0,3 kg: 1,30 kg ditagih 1 kg, 1,31 kg ditagih 2 kg.
- Ini **bukan** pelacak status kiriman — tidak ada scraping/API berbayar.
  `urlTracking` mengantar ke halaman resmi kurir; resi ditempel di sana.
- Tidak berafiliasi dengan ekspedisi mana pun. Nama kurir dipakai deskriptif.

## Kembangkan dari source

```bash
git clone https://github.com/junanda24/daily-id-paket
cd daily-id-paket
npm test            # 31 tes, node --test
node examples/contoh.js
node bin/id-paket.js --help
```

## Struktur

```
src/kurir.js   tabel data kurir — satu sumber kebenaran
src/resi.js    normalisasi, deteksi, ekstrak dari teks
src/berat.js   volumetrik, tagih, saran hemat, banding
src/index.js   permukaan publik
bin/id-paket.js  CLI
index.d.ts     type definitions
test/          tes node:test
examples/      contoh jalan
openspec/      spec & arsip perubahan (program 1 Hari 1 Project)
```

## Catatan build

- Dibuat 2026-12-18 sebagai project harian #64 program "1 Hari 1 Project".
- Sengaja tidak dibuat: status tracking live (butuh API berbayar/scraping
  rapuh), tarif ongkir per kota (data tarif berubah dan per agen), pola
  Ninja/TIKI (tidak terverifikasi).
- Skor keyakinan adalah penilaian pola, bukan probabilitas statistik.

Lisensi MIT.
