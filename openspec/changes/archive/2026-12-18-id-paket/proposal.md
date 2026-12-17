# Proposal — id-paket

## Apa
Paket npm zero-dependency `id-paket`: mesin paket Indonesia untuk developer
e-commerce/seller. Empat kemampuan yang saling nyambung:

1. **Deteksi kurir dari nomor resi** — pola resi JNE, J&T, SiCepat, AnterAja,
   Shopee Express (SPX), Lion Parcel, ID Express, Pos Indonesia, Lazada
   Express, Wahana — dengan skor keyakinan dan kejujuran ambiguitas
   (12 digit angka bisa SiCepat/J&T Cargo; paket ini bilang begitu, bukan
   sok yakin).
2. **Ekstrak resi dari teks chat berantakan** — "kak resinya JP7417965180 ya,
   ditunggu" langsung ketemu resinya, nomor HP 08xx tidak ikut keambil.
3. **Berat volumetrik & berat tagih per kurir** — pembagi per kurir
   (umumnya 6000, JNE Trucking 5000), toleransi pembulatan 0,3 kg yang
   dipakai ekspedisi (1,30 kg ditagih 1 kg; 1,31 kg ditagih 2 kg).
4. **Saran hemat dimensi** — kalau berat tagih naik gara-gara volume,
   hitung sisi mana yang cukup dikurangi berapa cm supaya turun satu
   bracket kilogram. Ini yang bikin seller berhenti nombok ongkir.

Plus CLI `id-paket` (resi/scan/berat/banding) dan URL halaman tracking
resmi tiap kurir.

## Kenapa mengejutkan
Semua seller Indonesia pernah nombok ongkir gara-gara volumetrik dan pernah
dikirimi resi tanpa nama kurirnya. Tools cek resi online ada, tapi library
yang bisa ditanam di aplikasi seller — deteksi + ekstrak dari chat + hitung
tagih + saran kemas — belum ada di npm. Bukan kalkulator satu fungsi:
ini mesin logistik kecil dengan data pola nyata.

## Kenapa npm package, kenapa tanpa backend
Konsumennya developer (aplikasi seller, bot WA, dashboard order). Semua
logika deterministik client-side; tracking status live butuh API berbayar/
scraping — sengaja TIDAK dibuat, diganti URL tracking resmi. Rotasi bentuk:
kemarin web app, kemarinnya game — hari ini package.

## Data & kejujuran
Pola resi dari contoh terdokumentasi (Biteship, Mekari Desty, SerbaPintas,
cekcargo, Everpro, Mengantar — diriset 2026-12-18). Pola yang tidak
terverifikasi (Ninja, TIKI) TIDAK dimasukkan. Skor keyakinan mencerminkan
kekuatan pola: awalan khas (SPXID, 99LP, IDD) ≈ 0,95; angka polos yang
tumpang tindih antar kurir ≤ 0,85 dan ditandai ambigu.

## Anti-slop / IP
Copy Bahasa Indonesia natural, tanpa klaim marketing. Nama kurir dipakai
deskriptif (nominative fair use); tidak ada logo/aset pihak ketiga.
Disclaimer: tidak berafiliasi dengan ekspedisi mana pun.
