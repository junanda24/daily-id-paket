import { KURIR, kurirById } from './kurir.js';

/** Rapikan resi: huruf besar, buang spasi. Tanda hubung dipertahankan. */
export function normalisasiResi(input) {
  if (typeof input !== 'string') {
    throw new TypeError(`resi harus string, dapat: ${typeof input}`);
  }
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Deteksi kurir dari nomor resi.
 * Mengembalikan semua kandidat terurut keyakinan — pola angka polos memang
 * tumpang tindih antar kurir, jadi `ambiguous` jujur bilang begitu.
 */
export function deteksiResi(input) {
  const resi = normalisasiResi(input);
  const candidates = [];
  for (const kurir of KURIR) {
    let best = null;
    for (const pola of kurir.pola) {
      if (pola.regex.test(resi) && (!best || pola.confidence > best.confidence)) {
        best = pola;
      }
    }
    if (best) {
      candidates.push({
        kurir: kurir.id,
        nama: kurir.nama,
        confidence: best.confidence,
        alasan: best.alasan,
        tracking: kurir.tracking,
      });
    }
  }
  candidates.sort((a, b) => b.confidence - a.confidence);
  const ambiguous =
    candidates.length > 1 && candidates[0].confidence - candidates[1].confidence < 0.15;
  return { resi, best: candidates[0] ?? null, candidates, ambiguous };
}

/** Apakah token ini nomor HP Indonesia (bukan resi)? */
function nomorHp(token) {
  return /^08\d{8,11}$/.test(token);
}

/**
 * Temukan semua resi di dalam teks bebas (chat WA, email, catatan order).
 * Nomor HP 08xx dan angka pendek tidak ikut keambil.
 */
export function ekstrakResi(teks) {
  if (typeof teks !== 'string') {
    throw new TypeError(`teks harus string, dapat: ${typeof teks}`);
  }
  const token = teks.toUpperCase().match(/[A-Z0-9]+(?:-[A-Z0-9]+)?/g) ?? [];
  const hasil = [];
  const terlihat = new Set();
  for (const t of token) {
    if (t.length < 8 || terlihat.has(t) || nomorHp(t)) continue;
    // Angka murni di bawah 10 digit bukan resi kurir mana pun yang dikenal.
    if (/^\d+$/.test(t) && t.length < 10) continue;
    const deteksi = deteksiResi(t);
    if (deteksi.best && deteksi.best.confidence >= 0.5) {
      terlihat.add(t);
      hasil.push(deteksi);
    }
  }
  return hasil;
}

/** URL halaman tracking resmi kurir (resi ditempel manual di halaman itu). */
export function urlTracking(kurirId) {
  const kurir = kurirById(kurirId);
  if (!kurir) throw new RangeError(`kurir tidak dikenal: ${kurirId}`);
  return kurir.tracking;
}
