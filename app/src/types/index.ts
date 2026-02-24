// Tipe data untuk alat bantu kerja
export interface ChecklistItem {
  komponen: string;
  kriteria: string;
  status?: 'ok' | 'tidak_ok' | null;
  keterangan?: string;
  // Foto dan analisis AI
  foto?: string; // Base64 image
  fotoAnalisis?: AIAnalysisResult;
}

export interface AIAnalysisResult {
  isValid: boolean;
  confidence: number;
  detectedObjects: string[];
  message: string;
  analyzedAt: string;
  /** Deskripsi apa yang terlihat di gambar (dari AI) */
  description?: string;
  /** Apakah objek di foto sesuai dengan alat yang dipilih */
  toolMatch?: boolean;
  /** Alasan alat sesuai/tidak sesuai (mis. "Foto menampilkan kunci inggris, bukan Air Duster Gun.") */
  toolMatchReason?: string;
  /** Apakah kondisi fisik memenuhi kriteria */
  conditionValid?: boolean;
  /** Alasan kondisi memenuhi/tidak memenuhi kriteria */
  conditionReason?: string;
}

export interface Tool {
  id: string;
  nama: string;
  kategori: string;
  checklist: ChecklistItem[];
  gambar?: string;
}

export interface InspectionRecord {
  id: string;
  toolId: string;
  toolName: string;
  toolCodeId?: string; // ID kode spesifik alat (jika ada)
  toolCodeKode?: string; // Kode spesifik alat (jika ada)
  toolCodeDetail?: string; // Detail kode alat (jika ada)
  category: string;
  inspectorId: string; // ID pemeriksa dari database
  inspectorName: string;
  locationId: string; // ID lokasi dari database
  locationName: string;
  date: string;
  time: string;
  results: ChecklistItem[];
  overallStatus: 'layak' | 'tidak_layak';
  notes?: string;
  // Foto overview alat (opsional)
  fotoOverview?: string;
}

export type ToolCategory = 'Common Tools' | 'Special Tools' | 'Small Equipment' | 'Lifting Gear' | 'Supporting Tools';

export const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Common Tools': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  'Special Tools': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'Small Equipment': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  'Lifting Gear': { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  'Supporting Tools': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
};

// Kriteria AI untuk setiap komponen
export const AI_CRITERIA: Record<string, string[]> = {
  'Kondisi fisik alat': ['tool', 'equipment', 'metal', 'handle'],
  'Fungsi alat': ['tool', 'equipment', 'moving parts'],
  'Kebersihan alat': ['tool', 'clean', 'no rust'],
  'Keamanan penggunaan': ['tool', 'safety', 'guard'],
  'Kelengkapan alat': ['tool', 'complete', 'parts'],
  'Akurasi/kalibrasi': ['gauge', 'meter', 'display', 'digital'],
  'Kabel dan koneksi': ['cable', 'wire', 'connector', 'plug'],
  'Sakelar/tombol': ['switch', 'button', 'control'],
  'Pelindung/safety guard': ['guard', 'cover', 'protection'],
  'Kondisi sling/chain': ['chain', 'sling', 'metal', 'hook'],
  'Hook/shackle': ['hook', 'shackle', 'metal', 'lifting'],
  'Label/sertifikat': ['label', 'tag', 'certificate'],
  'Beban maksimum': ['label', 'SWL', 'capacity'],
  'Kondisi struktur': ['structure', 'frame', 'metal'],
  'Fungsi mekanis': ['mechanical', 'moving', 'parts'],
  'Kaki/penyangga': ['leg', 'stand', 'base', 'support'],
  'Safety lock': ['lock', 'safety', 'latch'],
};
