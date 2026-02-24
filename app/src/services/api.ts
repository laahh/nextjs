import type { InspectionRecord, Tool, AIAnalysisResult } from '@/types';

// Gunakan URL lengkap (dengan http://) agar request tidak salah arah.
// Jika VITE_API_URL kosong/undefined = same origin (frontend di-serve oleh backend).
const API_BASE = (() => {
  const url = import.meta.env.VITE_API_URL;
  if (url && (url.startsWith('http://') || url.startsWith('https://'))) return url;
  if (url === '' || url === undefined) return ''; // same origin (production)
  return 'http://localhost:3001'; // development default
})();

async function request<T>(
  path: string,
  options?: Omit<RequestInit, 'body'> & { body?: unknown }
): Promise<T> {
  const { body, ...rest } = options || {};
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...rest.headers,
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface Inspector {
  id: string;
  nama: string;
  nik: string;
  jabatan: string;
  departemen: string;
  aktif: boolean;
}

export interface Location {
  id: string;
  nama: string;
  tipe: string;
  keterangan?: string;
}

export interface ToolCode {
  id: string;
  kode: string;
  nama: string;
  parentToolId: string;
  merek?: string;
  model?: string;
  serialNumber?: string;
  tahunPembelian?: number;
  kondisi: string;
  lokasiSimpan?: string;
}

export const api = {
  getInspections(): Promise<InspectionRecord[]> {
    return request<InspectionRecord[]>('/api/inspections');
  },
  createInspection(record: InspectionRecord): Promise<InspectionRecord> {
    return request<InspectionRecord>('/api/inspections', {
      method: 'POST',
      body: record,
    });
  },
  deleteInspection(id: string): Promise<void> {
    return request<void>(`/api/inspections/${id}`, { method: 'DELETE' });
  },

  getInspectors(): Promise<Inspector[]> {
    return request<Inspector[]>('/api/inspectors');
  },
  getLocations(): Promise<Location[]> {
    return request<Location[]>('/api/locations');
  },
  getTools(): Promise<Tool[]> {
    return request<Tool[]>('/api/tools');
  },
  getToolById(id: string): Promise<Tool | null> {
    return request<Tool | null>(`/api/tools/${id}`);
  },
  createTool(tool: { id?: string; nama: string; kategori: string; checklist?: { komponen: string; kriteria: string }[]; gambar?: string }): Promise<Tool> {
    return request<Tool>('/api/tools', { method: 'POST', body: tool });
  },
  updateTool(id: string, tool: { nama: string; kategori: string; checklist?: { komponen: string; kriteria: string }[]; gambar?: string }): Promise<Tool> {
    return request<Tool>(`/api/tools/${id}`, { method: 'PUT', body: tool });
  },
  deleteTool(id: string): Promise<void> {
    return request<void>(`/api/tools/${id}`, { method: 'DELETE' });
  },
  getToolCodes(parentToolId?: string): Promise<ToolCode[]> {
    const q = parentToolId ? `?parentToolId=${encodeURIComponent(parentToolId)}` : '';
    return request<ToolCode[]>(`/api/tool-codes${q}`);
  },
  getCategories(): Promise<string[]> {
    return request<string[]>('/api/categories');
  },

  /**
   * Analisis foto oleh AI (Gemini): gambar dikirim ke server lalu ke Gemini untuk dianalisis.
   * Payload berisi imageBase64 (data URL atau base64), toolName, komponen, kriteria.
   */
  analyzePhoto(payload: {
    imageBase64: string;
    toolName: string;
    komponen: string;
    kriteria: string;
  }): Promise<AIAnalysisResult> {
    return request<AIAnalysisResult>('/api/ai/analyze-photo', {
      method: 'POST',
      body: payload,
    });
  },
};
