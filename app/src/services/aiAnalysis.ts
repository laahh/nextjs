import type { AIAnalysisResult } from '@/types';
import { AI_CRITERIA } from '@/types';
import { api } from '@/services/api';

/**
 * Analisis foto dengan AI (Gemini): validasi jenis alat + kondisi sesuai kriteria form.
 * Jika toolName diberikan, memanggil backend /api/ai/analyze-photo (Gemini).
 * Jika tidak, fallback ke simulasi (offline).
 */
export async function analyzePhoto(
  imageBase64: string,
  komponen: string,
  kriteria: string,
  toolName?: string
): Promise<AIAnalysisResult> {
  if (toolName && toolName.trim()) {
    try {
      // Kirim gambar (base64) ke backend → Gemini; hasil sesuai isi gambar asli
      const res = await api.analyzePhoto({
        imageBase64,
        toolName: toolName.trim(),
        komponen,
        kriteria,
      });
      return {
        isValid: res.isValid,
        confidence: res.confidence,
        detectedObjects: res.detectedObjects ?? [],
        message: res.message,
        analyzedAt: res.analyzedAt ?? new Date().toISOString(),
        description: res.description,
        toolMatch: res.toolMatch,
        toolMatchReason: res.toolMatchReason,
        conditionValid: res.conditionValid,
        conditionReason: res.conditionReason,
      };
    } catch (err) {
      console.warn('AI API gagal:', err);
      // Jangan pakai simulasi acak (metal, handle) — tampilkan hasil "tidak valid" + pesan error
      const errorMessage =
        err instanceof Error ? err.message : 'Koneksi gagal';
      return {
        isValid: false,
        confidence: 0,
        detectedObjects: [],
        message: `Analisis AI tidak berjalan. ${errorMessage} Pastikan backend aktif dan API key (QWEN_API_KEY atau GEMINI_API_KEY) di backend/.env valid. Klik "Analisis Ulang" atau ganti foto.`,
        analyzedAt: new Date().toISOString(),
        toolMatch: false,
        toolMatchReason: 'Server AI tidak merespons. Periksa koneksi dan backend.',
        conditionValid: false,
        conditionReason: 'Tidak dapat menganalisis karena layanan AI tidak tersedia.',
      };
    }
  }
  return analyzePhotoFallback(imageBase64, komponen, kriteria);
}

// Fallback simulasi bila API tidak dipanggil atau gagal
function analyzePhotoFallback(
  _imageBase64: string,
  komponen: string,
  _kriteria: string
): Promise<AIAnalysisResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const expectedObjects = AI_CRITERIA[komponen] || ['tool', 'equipment'];
      const detectedObjects = simulateObjectDetection(_imageBase64, expectedObjects);
      const matchedObjects = detectedObjects.filter((obj) =>
        expectedObjects.some((expected) => obj.toLowerCase().includes(expected.toLowerCase()))
      );
      const confidence = Math.min(
        95,
        Math.max(60, (matchedObjects.length / expectedObjects.length) * 100 + Math.random() * 20)
      );
      const isValid = confidence >= 60 && matchedObjects.length > 0;
      const message = isValid
        ? `✅ Foto valid! Terdeteksi: ${detectedObjects.slice(0, 3).join(', ')}. Confidence: ${confidence.toFixed(1)}%`
        : `⚠️ Foto tidak jelas atau tidak sesuai. Terdeteksi: ${detectedObjects.join(', ') || 'tidak ada objek'}. Confidence: ${confidence.toFixed(1)}%. Silakan foto ulang.`;
      resolve({
        isValid,
        confidence,
        detectedObjects,
        message,
        analyzedAt: new Date().toISOString(),
      });
    }, 1500);
  });
}

// Simulasi deteksi objek dari gambar
function simulateObjectDetection(_imageBase64: string, expectedObjects: string[]): string[] {
  // Dalam produksi, ini akan mengirim gambar ke Vision API
  // Untuk simulasi, kita generate hasil berdasarkan expected objects
  
  const commonObjects = [
    'tool', 'equipment', 'metal', 'handle', 'machine',
    'cable', 'wire', 'connector', 'gauge', 'meter',
    'display', 'button', 'switch', 'guard', 'cover',
    'chain', 'sling', 'hook', 'label', 'tag',
    'structure', 'frame', 'leg', 'stand', 'lock'
  ];
  
  // Simulasi: 80% kemungkinan mendeteksi objek yang diharapkan
  const detected: string[] = [];
  
  expectedObjects.forEach(obj => {
    if (Math.random() > 0.2) {
      detected.push(obj);
    }
  });
  
  // Tambahkan beberapa objek random
  const randomExtras = Math.floor(Math.random() * 2);
  for (let i = 0; i < randomExtras; i++) {
    const randomObj = commonObjects[Math.floor(Math.random() * commonObjects.length)];
    if (!detected.includes(randomObj)) {
      detected.push(randomObj);
    }
  }
  
  return detected.length > 0 ? detected : ['object'];
}

// Verifikasi apakah foto sudah cukup jelas
export async function verifyPhotoQuality(imageBase64: string): Promise<{
  isClear: boolean;
  brightness: number;
  sharpness: number;
  message: string;
}> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Simulasi: cek ukuran dan format gambar
  const size = imageBase64.length;
  
  // Gambar base64 yang bagus biasanya > 50KB
  const isClear = size > 50000;
  const brightness = 70 + Math.random() * 25;
  const sharpness = 65 + Math.random() * 30;
  
  let message = 'Foto cukup jelas';
  if (!isClear) {
    message = 'Foto terlalu gelap atau blur. Silakan foto ulang dengan pencahayaan lebih baik.';
  } else if (sharpness < 70) {
    message = 'Foto sedikit blur. Usahakan kamera tetap stabil saat memotret.';
  }
  
  return {
    isClear,
    brightness,
    sharpness,
    message,
  };
}

// Batch analysis untuk multiple photos
export async function analyzeMultiplePhotos(
  photos: { imageBase64: string; komponen: string; kriteria: string; toolName?: string }[]
): Promise<AIAnalysisResult[]> {
  const results: AIAnalysisResult[] = [];
  for (const photo of photos) {
    const result = await analyzePhoto(
      photo.imageBase64,
      photo.komponen,
      photo.kriteria,
      photo.toolName
    );
    results.push(result);
  }
  return results;
}
