export interface PolaResi {
  regex: RegExp;
  confidence: number;
  alasan: string;
}

export interface Kurir {
  id: string;
  nama: string;
  /** Pembagi volumetrik; null bila tidak terverifikasi. */
  pembagi: number | null;
  /** URL halaman tracking resmi; null bila tidak ada. */
  tracking: string | null;
  pola: PolaResi[];
}

export const KURIR: Kurir[];
export function kurirById(id: string): Kurir | null;

export interface KandidatResi {
  kurir: string;
  nama: string;
  confidence: number;
  alasan: string;
  tracking: string | null;
}

export interface DeteksiResi {
  resi: string;
  best: KandidatResi | null;
  candidates: KandidatResi[];
  ambiguous: boolean;
}

export function normalisasiResi(input: string): string;
export function deteksiResi(input: string): DeteksiResi;
export function ekstrakResi(teks: string): DeteksiResi[];
export function urlTracking(kurirId: string): string | null;

export interface Dimensi {
  panjang: number;
  lebar: number;
  tinggi: number;
}

export interface OpsiBerat extends Dimensi {
  beratKg: number;
  kurir?: string;
  pembagi?: number;
}

export interface BeratTagih {
  kurir: string;
  pembagi: number;
  aktualKg: number;
  volumetrikKg: number;
  tertagihKg: number;
  dibulatkanKg: number;
  basis: 'volumetrik' | 'aktual';
}

export type SaranHemat =
  | (BeratTagih & {
      bisa: true;
      sisi: 'panjang' | 'lebar' | 'tinggi';
      dariCm: number;
      jadiCm: number;
      kurangiCm: number;
      bracketSekarangKg: number;
      bracketBaruKg: number;
    })
  | (BeratTagih & { bisa: false; alasan: string });

export function beratVolumetrik(opsi: Dimensi & { kurir?: string; pembagi?: number }): number;
export function bulatkanTagih(kg: number): number;
export function beratTagih(opsi: OpsiBerat): BeratTagih;
export function saranHematDimensi(opsi: OpsiBerat): SaranHemat;
export function bandingkanKurir(
  opsi: Dimensi & { beratKg: number },
): Array<BeratTagih & { nama: string }>;
