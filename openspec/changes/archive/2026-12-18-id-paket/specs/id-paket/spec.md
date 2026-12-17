# Spec — id-paket

## Requirement: deteksi kurir dari resi
Sistem SHALL mengenali pola resi kurir Indonesia dan mengembalikan kandidat
terurut dengan skor keyakinan 0–1.

### Scenario: awalan khas
- WHEN input `SPXID012345678901`
- THEN kandidat teratas Shopee Express dengan keyakinan ≥ 0,95

### Scenario: angka ambigu
- WHEN input 12 digit angka berawalan `00`
- THEN SiCepat jadi kandidat teratas TAPI `ambiguous: true` karena
  J&T Cargo juga 12 digit

### Scenario: bukan resi
- WHEN input `halo kak`
- THEN `best: null` dan kandidat kosong

## Requirement: ekstrak resi dari teks
Sistem SHALL menemukan resi di dalam kalimat chat dan SHALL NOT mengambil
nomor HP Indonesia (08xx) sebagai resi.

### Scenario: chat seller
- WHEN teks "kak resinya JP7417965180 ya, HP saya 081234567890"
- THEN tepat satu resi ditemukan (J&T) dan nomor HP tidak ikut

## Requirement: berat volumetrik & tagih
Sistem SHALL menghitung berat volumetrik (P×L×T/pembagi), mengambil nilai
terbesar vs berat aktual, lalu membulatkan dengan toleransi 0,3 kg.

### Scenario: boneka jumbo
- WHEN paket 40×40×25 cm, aktual 2 kg, kurir J&T (pembagi 6000)
- THEN volumetrik 6,67 kg, tertagih 6,67 kg, dibulatkan 7 kg

### Scenario: toleransi
- WHEN berat tertagih 1,30 kg THEN dibulatkan 1 kg
- WHEN berat tertagih 1,31 kg THEN dibulatkan 2 kg

## Requirement: saran hemat dimensi
WHEN berat tagih ditentukan volumetrik dan bracket > 1 kg, sistem SHALL
menyarankan pengurangan sisi terkecil (cm) untuk turun satu bracket.
WHEN ditentukan berat aktual, sistem SHALL menyatakan dimensi tidak menolong.

## Requirement: banding antar kurir
Sistem SHALL membandingkan berat tagih paket yang sama di semua kurir yang
pembaginya terverifikasi, terurut dari bracket terkecil.

## Requirement: CLI
CLI SHALL mendukung `resi`, `scan`, `berat`, `banding`, `--json`, dan
`--help`; input salah SHALL keluar dengan kode non-nol dan pesan jelas.
