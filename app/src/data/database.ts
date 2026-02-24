// Database Dummy untuk aplikasi Tools Inspection
// Berisi data master: Pemeriksa, Lokasi, dan Kode Alat

// ==================== DATA PEMERIKSA ====================
export interface Inspector {
  id: string;
  nama: string;
  nik: string;
  jabatan: string;
  departemen: string;
  aktif: boolean;
}

export const inspectorsData: Inspector[] = [
  { id: 'INS-001', nama: 'Ahmad Santoso', nik: '88001234', jabatan: 'Tool Keeper', departemen: 'Maintenance', aktif: true },
  { id: 'INS-002', nama: 'Budi Raharjo', nik: '88001235', jabatan: 'Mekanik Senior', departemen: 'Workshop', aktif: true },
  { id: 'INS-003', nama: 'Candra Wijaya', nik: '88001236', jabatan: 'Tool Assessor', departemen: 'K3', aktif: true },
  { id: 'INS-004', nama: 'Dedi Kurniawan', nik: '88001237', jabatan: 'Supervisor', departemen: 'Plant', aktif: true },
  { id: 'INS-005', nama: 'Eko Prasetyo', nik: '88001238', jabatan: 'Mekanik', departemen: 'Workshop', aktif: true },
  { id: 'INS-006', nama: 'Fajar Nugroho', nik: '88001239', jabatan: 'Tool Keeper', departemen: 'Pit Stop', aktif: true },
  { id: 'INS-007', nama: 'Guntur Saputra', nik: '88001240', jabatan: 'Inspektur', departemen: 'K3', aktif: true },
  { id: 'INS-008', nama: 'Hendra Wibowo', nik: '88001241', jabatan: 'Mekanik', departemen: 'Maintenance', aktif: true },
];

export const getActiveInspectors = (): Inspector[] => {
  return inspectorsData.filter(i => i.aktif);
};

export const getInspectorById = (id: string): Inspector | undefined => {
  return inspectorsData.find(i => i.id === id);
};

// ==================== DATA LOKASI ====================
export interface Location {
  id: string;
  nama: string;
  tipe: 'Workshop' | 'Pit Stop' | 'Warehouse' | 'Lapangan' | 'Kantor';
  keterangan?: string;
}

export const locationsData: Location[] = [
  { id: 'LOC-001', nama: 'Workshop A - Bengkel Utama', tipe: 'Workshop', keterangan: 'Bengkel perbaikan unit besar' },
  { id: 'LOC-002', nama: 'Workshop B - Bengkel Kecil', tipe: 'Workshop', keterangan: 'Bengkel perbaikan komponen' },
  { id: 'LOC-003', nama: 'Pit Stop 1 - Area Tambang', tipe: 'Pit Stop', keterangan: 'Workshop darurat di lapangan' },
  { id: 'LOC-004', nama: 'Pit Stop 2 - Area Hauling', tipe: 'Pit Stop', keterangan: 'Workshop perbaikan jalan' },
  { id: 'LOC-005', nama: 'Tools Room - Gudang Alat', tipe: 'Warehouse', keterangan: 'Penyimpanan alat bantu kerja' },
  { id: 'LOC-006', nama: 'Warehouse Sparepart', tipe: 'Warehouse', keterangan: 'Gudang suku cadang' },
  { id: 'LOC-007', nama: 'Area Loading - Lapangan', tipe: 'Lapangan', keterangan: 'Area pemuatan material' },
  { id: 'LOC-008', nama: 'Kantor Teknik', tipe: 'Kantor', keterangan: 'Administrasi teknik' },
  { id: 'LOC-009', nama: 'Workshop C - Listrik', tipe: 'Workshop', keterangan: 'Bengkel perbaikan kelistrikan' },
  { id: 'LOC-010', nama: 'Pit Stop 3 - Area Crushing', tipe: 'Pit Stop', keterangan: 'Workshop crusher' },
];

export const getLocationsByType = (tipe: Location['tipe']): Location[] => {
  return locationsData.filter(l => l.tipe === tipe);
};

export const getLocationById = (id: string): Location | undefined => {
  return locationsData.find(l => l.id === id);
};

// ==================== DATA KODE ALAT (PARENT-CHILD) ====================
export interface ToolCode {
  id: string;
  kode: string;
  nama: string;
  parentToolId: string; // Referensi ke Tool.id
  merek?: string;
  model?: string;
  serialNumber?: string;
  tahunPembelian?: number;
  kondisi: 'Baik' | 'Perlu Perbaikan' | 'Rusak';
  lokasiSimpan: string;
}

// Database kode alat dengan struktur parent-child
// Parent = Jenis Alat (dari toolsData), Child = Kode Spesifik Alat
export const toolCodesData: ToolCode[] = [
  // ===== COMMON TOOLS =====
  // Air Duster Gun (COM-001)
  { id: 'TC-001', kode: 'ADG-001', nama: 'Air Duster Gun 1/4"', parentToolId: 'COM-001', merek: 'Stanley', model: 'ST-AD100', serialNumber: 'SN123456', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak A1' },
  { id: 'TC-002', kode: 'ADG-002', nama: 'Air Duster Gun 3/8"', parentToolId: 'COM-001', merek: 'Stanley', model: 'ST-AD200', serialNumber: 'SN123457', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak A1' },
  { id: 'TC-003', kode: 'ADG-003', nama: 'Air Duster Gun Heavy Duty', parentToolId: 'COM-001', merek: 'Ingersoll Rand', model: 'IR-AD500', serialNumber: 'SN123458', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak A2' },
  
  // Air Ratchet Wrench (COM-002)
  { id: 'TC-004', kode: 'ARW-001', nama: 'Air Ratchet 1/4"', parentToolId: 'COM-002', merek: 'Snap-on', model: 'SO-AR25', serialNumber: 'SN223456', tahunPembelian: 2021, kondisi: 'Baik', lokasiSimpan: 'Rak B1' },
  { id: 'TC-005', kode: 'ARW-002', nama: 'Air Ratchet 3/8"', parentToolId: 'COM-002', merek: 'Snap-on', model: 'SO-AR38', serialNumber: 'SN223457', tahunPembelian: 2021, kondisi: 'Baik', lokasiSimpan: 'Rak B1' },
  { id: 'TC-006', kode: 'ARW-003', nama: 'Air Ratchet 1/2"', parentToolId: 'COM-002', merek: 'Ingersoll Rand', model: 'IR-AR50', serialNumber: 'SN223458', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak B2' },
  
  // Buffing Wheel (COM-003)
  { id: 'TC-007', kode: 'BFW-001', nama: 'Buffing Wheel 6"', parentToolId: 'COM-003', merek: 'Bosch', model: 'BS-BF150', serialNumber: 'SN323456', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak C1' },
  { id: 'TC-008', kode: 'BFW-002', nama: 'Buffing Wheel 8"', parentToolId: 'COM-003', merek: 'Bosch', model: 'BS-BF200', serialNumber: 'SN323457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak C1' },
  
  // Chisel/Pahat (COM-006)
  { id: 'TC-009', kode: 'CHS-001', nama: 'Chisel Set 3pcs', parentToolId: 'COM-006', merek: 'Tekiro', model: 'TK-CH3', serialNumber: 'SN423456', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak D1' },
  { id: 'TC-010', kode: 'CHS-002', nama: 'Cold Chisel 1"', parentToolId: 'COM-006', merek: 'Kennedy', model: 'KN-CH25', serialNumber: 'SN423457', tahunPembelian: 2021, kondisi: 'Perlu Perbaikan', lokasiSimpan: 'Rak D2' },
  { id: 'TC-011', kode: 'CHS-003', nama: 'Cold Chisel 3/4"', parentToolId: 'COM-006', merek: 'Kennedy', model: 'KN-CH19', serialNumber: 'SN423458', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak D1' },
  
  // Circlip Plier (COM-007)
  { id: 'TC-012', kode: 'CRP-001', nama: 'Circlip Plier Internal 7"', parentToolId: 'COM-007', merek: 'Knipex', model: 'KX-CR7I', serialNumber: 'SN523456', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak E1' },
  { id: 'TC-013', kode: 'CRP-002', nama: 'Circlip Plier External 7"', parentToolId: 'COM-007', merek: 'Knipex', model: 'KX-CR7E', serialNumber: 'SN523457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak E1' },
  { id: 'TC-014', kode: 'CRP-003', nama: 'Circlip Plier Set 4pcs', parentToolId: 'COM-007', merek: 'Tekiro', model: 'TK-CR4', serialNumber: 'SN523458', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak E2' },
  
  // Cutting Disc (COM-008)
  { id: 'TC-015', kode: 'CTD-001', nama: 'Cutting Disc 4"', parentToolId: 'COM-008', merek: 'Norton', model: 'NT-CD100', serialNumber: 'SN623456', tahunPembelian: 2024, kondisi: 'Baik', lokasiSimpan: 'Rak F1' },
  { id: 'TC-016', kode: 'CTD-002', nama: 'Cutting Disc 7"', parentToolId: 'COM-008', merek: 'Norton', model: 'NT-CD180', serialNumber: 'SN623457', tahunPembelian: 2024, kondisi: 'Baik', lokasiSimpan: 'Rak F1' },
  
  // Gergaji Kayu & Besi (COM-010)
  { id: 'TC-017', kode: 'GRJ-001', nama: 'Gergaji Tangan 18"', parentToolId: 'COM-010', merek: 'Stanley', model: 'ST-SW18', serialNumber: 'SN723456', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak G1' },
  { id: 'TC-018', kode: 'GRJ-002', nama: 'Gergaji Besi 12"', parentToolId: 'COM-010', merek: 'Bahco', model: 'BH-HK12', serialNumber: 'SN723457', tahunPembelian: 2021, kondisi: 'Perlu Perbaikan', lokasiSimpan: 'Rak G2' },
  
  // Hexagonal Key (COM-012)
  { id: 'TC-019', kode: 'HXK-001', nama: 'Hex Key Set Metric 9pcs', parentToolId: 'COM-012', merek: 'Bondhus', model: 'BD-HX9M', serialNumber: 'SN823456', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak H1' },
  { id: 'TC-020', kode: 'HXK-002', nama: 'Hex Key Set Inch 9pcs', parentToolId: 'COM-012', merek: 'Bondhus', model: 'BD-HX9I', serialNumber: 'SN823457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak H1' },
  { id: 'TC-021', kode: 'HXK-003', nama: 'T-Handle Hex Key Set 8pcs', parentToolId: 'COM-012', merek: 'Tekiro', model: 'TK-TH8', serialNumber: 'SN823458', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak H2' },
  
  // ===== SPECIAL TOOLS =====
  // Air Gauge Meter (SPE-001)
  { id: 'TC-022', kode: 'AGM-001', nama: 'Digital Pressure Gauge 0-10 bar', parentToolId: 'SPE-001', merek: 'Wika', model: 'WK-DG10', serialNumber: 'SN923456', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak S1' },
  { id: 'TC-023', kode: 'AGM-002', nama: 'Analog Pressure Gauge 0-16 bar', parentToolId: 'SPE-001', merek: 'Ashcroft', model: 'AS-AG16', serialNumber: 'SN923457', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak S1' },
  
  // Torque Wrench (SPE-012)
  { id: 'TC-024', kode: 'TQW-001', nama: 'Torque Wrench 3/8" 10-50 Nm', parentToolId: 'SPE-012', merek: 'Norbar', model: 'NB-TW38', serialNumber: 'SNA23456', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak S2' },
  { id: 'TC-025', kode: 'TQW-002', nama: 'Torque Wrench 1/2" 20-100 Nm', parentToolId: 'SPE-012', merek: 'Norbar', model: 'NB-TW12', serialNumber: 'SNA23457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak S2' },
  { id: 'TC-026', kode: 'TQW-003', nama: 'Torque Wrench Digital 1/2"', parentToolId: 'SPE-012', merek: 'Snap-on', model: 'SO-TWD', serialNumber: 'SNA23458', tahunPembelian: 2024, kondisi: 'Baik', lokasiSimpan: 'Rak S3' },
  
  // Multimeter (SPE-006)
  { id: 'TC-027', kode: 'MLT-001', nama: 'Digital Multimeter Fluke 87V', parentToolId: 'SPE-006', merek: 'Fluke', model: 'FL-87V', serialNumber: 'SNB23456', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak S4' },
  { id: 'TC-028', kode: 'MLT-002', nama: 'Digital Multimeter Hioki DT4252', parentToolId: 'SPE-006', merek: 'Hioki', model: 'HK-DT4252', serialNumber: 'SNB23457', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak S4' },
  
  // ===== SMALL EQUIPMENT =====
  // Air Chisel (SMA-001)
  { id: 'TC-029', kode: 'ACH-001', nama: 'Air Chisel Heavy Duty', parentToolId: 'SMA-001', merek: 'Chicago Pneumatic', model: 'CP-AC70', serialNumber: 'SNC23456', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Rak EQ1' },
  { id: 'TC-030', kode: 'ACH-002', nama: 'Air Chisel Standard', parentToolId: 'SMA-001', merek: 'Ingersoll Rand', model: 'IR-AC40', serialNumber: 'SNC23457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak EQ1' },
  
  // Bench Grinder (SMA-006)
  { id: 'TC-031', kode: 'BDG-001', nama: 'Bench Grinder 6" 350W', parentToolId: 'SMA-006', merek: 'Bosch', model: 'BS-BG150', serialNumber: 'SND23456', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Area EQ1' },
  { id: 'TC-032', kode: 'BDG-002', nama: 'Bench Grinder 8" 550W', parentToolId: 'SMA-006', merek: 'Makita', model: 'MK-GB200', serialNumber: 'SND23457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Area EQ2' },
  
  // Cordless Drill (SMA-009)
  { id: 'TC-033', kode: 'CDR-001', nama: 'Cordless Drill 18V Li-ion', parentToolId: 'SMA-009', merek: 'Makita', model: 'MK-DF458', serialNumber: 'SNE23456', tahunPembelian: 2024, kondisi: 'Baik', lokasiSimpan: 'Rak EQ2' },
  { id: 'TC-034', kode: 'CDR-002', nama: 'Cordless Drill 20V Brushless', parentToolId: 'SMA-009', merek: 'Dewalt', model: 'DW-DC720', serialNumber: 'SNE23457', tahunPembelian: 2024, kondisi: 'Baik', lokasiSimpan: 'Rak EQ2' },
  { id: 'TC-035', kode: 'CDR-003', nama: 'Cordless Impact Drill 18V', parentToolId: 'SMA-009', merek: 'Bosch', model: 'BS-GSB18', serialNumber: 'SNE23458', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Rak EQ3' },
  
  // Mesin Las (SMA-013)
  { id: 'TC-036', kode: 'WLD-001', nama: 'Welding Machine MMA 200A', parentToolId: 'SMA-013', merek: 'Lincoln', model: 'LK-MMA200', serialNumber: 'SNF23456', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Area Las' },
  { id: 'TC-037', kode: 'WLD-002', nama: 'Welding Machine MIG 250A', parentToolId: 'SMA-013', merek: 'Miller', model: 'ML-MIG250', serialNumber: 'SNF23457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Area Las' },
  
  // Kompresor (SMA-002)
  { id: 'TC-038', kode: 'CMP-001', nama: 'Air Compressor 3HP 100L', parentToolId: 'SMA-002', merek: 'Puma', model: 'PM-AC3100', serialNumber: 'SNG23456', tahunPembelian: 2022, kondisi: 'Baik', lokasiSimpan: 'Area Kompresor' },
  { id: 'TC-039', kode: 'CMP-002', nama: 'Air Compressor 5HP 200L', parentToolId: 'SMA-002', merek: 'Swan', model: 'SW-AC5200', serialNumber: 'SNG23457', tahunPembelian: 2023, kondisi: 'Baik', lokasiSimpan: 'Area Kompresor' },
  { id: 'TC-040', kode: 'CMP-003', nama: 'Portable Screw Compressor', parentToolId: 'SMA-002', merek: 'Atlas Copco', model: 'AC-XAS37', serialNumber: 'SNG23458', tahunPembelian: 2024, kondisi: 'Baik', lokasiSimpan: 'Area Kompresor' },
];

// Helper functions untuk ToolCode
export const getToolCodesByParentId = (parentToolId: string): ToolCode[] => {
  return toolCodesData.filter(tc => tc.parentToolId === parentToolId);
};

export const getToolCodeById = (id: string): ToolCode | undefined => {
  return toolCodesData.find(tc => tc.id === id);
};

export const getToolCodeByKode = (kode: string): ToolCode | undefined => {
  return toolCodesData.find(tc => tc.kode === kode);
};

// Get semua parent tool IDs yang punya children
export const getParentToolIdsWithCodes = (): string[] => {
  const parentIds = new Set(toolCodesData.map(tc => tc.parentToolId));
  return Array.from(parentIds);
};

// Cek apakah tool punya kode spesifik
export const hasToolCodes = (toolId: string): boolean => {
  return toolCodesData.some(tc => tc.parentToolId === toolId);
};
