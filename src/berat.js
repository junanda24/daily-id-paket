import { KURIR, kurirById } from './kurir.js';

const TOLERANSI_KG = 0.3; // toleransi pembulatan ekspedisi (Everpro/Mengantar)

function cekPositif(nama, nilai) {
  if (typeof nilai !== 'number' || !Number.isFinite(nilai) || nilai <= 0) {
    throw new RangeError(`${nama} harus angka > 0, dapat: ${nilai}`);
  }
  return nilai;
}

function pembagiUntuk(kurirId, pembagiManual) {
  if (pembagiManual != null) return cekPositif('pembagi', pembagiManual);
  const kurir = kurirById(kurirId ?? 'jnt');
  if (!kurir) throw new RangeError(`kurir tidak dikenal: ${kurirId}`);
  if (kurir.pembagi == null) {
    throw new RangeError(
      `pembagi volumetrik ${kurir.nama} tidak terverifikasi; isi opsi pembagi manual`,
    );
  }
  return kurir.pembagi;
}

/** Berat volumetrik (kg) dari dimensi cm. Default pembagi 6000. */
export function beratVolumetrik({ panjang, lebar, tinggi, kurir, pembagi } = {}) {
  const p = cekPositif('panjang', panjang);
  const l = cekPositif('lebar', lebar);
  const t = cekPositif('tinggi', tinggi);
  return (p * l * t) / pembagiUntuk(kurir, pembagi);
}

/**
 * Bulatkan berat tagih ala ekspedisi: fraksi ≤ 0,30 kg turun,
 * di atasnya naik ke kilogram berikutnya. Minimum 1 kg.
 */
export function bulatkanTagih(kg) {
  cekPositif('kg', kg);
  const utuh = Math.floor(kg);
  const fraksi = kg - utuh;
  const hasil = fraksi <= TOLERANSI_KG + 1e-9 ? utuh : utuh + 1;
  return Math.max(1, hasil);
}

/**
 * Berat yang benar-benar ditagih kurir: terbesar antara aktual dan
 * volumetrik, lalu dibulatkan dengan toleransi 0,3 kg.
 */
export function beratTagih({ beratKg, panjang, lebar, tinggi, kurir = 'jnt', pembagi } = {}) {
  const aktual = cekPositif('beratKg', beratKg);
  const pembagiPakai = pembagiUntuk(kurir, pembagi);
  const volumetrik = beratVolumetrik({ panjang, lebar, tinggi, pembagi: pembagiPakai });
  const tertagih = Math.max(aktual, volumetrik);
  return {
    kurir,
    pembagi: pembagiPakai,
    aktualKg: aktual,
    volumetrikKg: volumetrik,
    tertagihKg: tertagih,
    dibulatkanKg: bulatkanTagih(tertagih),
    basis: volumetrik > aktual ? 'volumetrik' : 'aktual',
  };
}

/**
 * Saran hemat: kalau bracket naik gara-gara volume, sisi mana yang cukup
 * dikurangi berapa cm supaya turun satu kilogram tagih?
 */
export function saranHematDimensi({ beratKg, panjang, lebar, tinggi, kurir = 'jnt', pembagi } = {}) {
  const tagih = beratTagih({ beratKg, panjang, lebar, tinggi, kurir, pembagi });
  if (tagih.basis === 'aktual') {
    return {
      bisa: false,
      alasan: 'berat tagih ditentukan timbangan, mengecilkan kardus tidak menolong',
      ...tagih,
    };
  }
  if (tagih.dibulatkanKg <= 1) {
    return { bisa: false, alasan: 'sudah bracket minimum 1 kg', ...tagih };
  }
  // Target: volumetrik ≤ (bracket−1) + toleransi → tetap dibulatkan bracket−1,
  // dan harus tetap ≥ berat aktual supaya bracket benar-benar turun.
  const targetKg = tagih.dibulatkanKg - 1 + TOLERANSI_KG;
  if (tagih.aktualKg > targetKg) {
    return {
      bisa: false,
      alasan: 'berat aktual sendiri sudah di bracket ini',
      ...tagih,
    };
  }
  const targetVolume = targetKg * tagih.pembagi;
  const sisi = [
    ['panjang', panjang, lebar * tinggi],
    ['lebar', lebar, panjang * tinggi],
    ['tinggi', tinggi, panjang * lebar],
  ];
  let terbaik = null;
  for (const [nama, nilai, luasLain] of sisi) {
    const maksimum = targetVolume / luasLain;
    const kurangi = nilai - maksimum;
    if (maksimum >= 1 && kurangi > 0 && (!terbaik || kurangi < terbaik.kurangiCm)) {
      terbaik = { sisi: nama, dariCm: nilai, jadiCm: Math.floor(maksimum * 10) / 10, kurangiCm: kurangi };
    }
  }
  if (!terbaik) {
    return { bisa: false, alasan: 'tidak ada pengurangan sisi yang masuk akal', ...tagih };
  }
  return {
    bisa: true,
    ...terbaik,
    bracketSekarangKg: tagih.dibulatkanKg,
    bracketBaruKg: tagih.dibulatkanKg - 1,
    ...tagih,
  };
}

/** Bandingkan berat tagih paket yang sama di semua kurir ber-pembagi terverifikasi. */
export function bandingkanKurir({ beratKg, panjang, lebar, tinggi } = {}) {
  return KURIR.filter((k) => k.pembagi != null)
    .map((k) => ({ nama: k.nama, ...beratTagih({ beratKg, panjang, lebar, tinggi, kurir: k.id }) }))
    .sort((a, b) => a.dibulatkanKg - b.dibulatkanKg || a.tertagihKg - b.tertagihKg);
}
