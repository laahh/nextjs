import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ClipboardCheck, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Save,
  ArrowLeft,
  Wrench,
  Calendar,
  User,
  MapPin,
  Camera,
  Upload,
  Sparkles,
  Barcode,
  Package,
  Loader2
} from 'lucide-react';
import { toolsData, getToolById as getToolByIdStatic } from '@/data/tools';
import { inspectorsData, locationsData, toolCodesData, getToolCodesByParentId as getToolCodesByParentIdStatic } from '@/data/database';
import type { InspectionRecord, ChecklistItem, Tool, AIAnalysisResult } from '@/types';
import { CATEGORY_COLORS } from '@/types';
import { toast } from 'sonner';
import { CameraCapture } from '@/components/CameraCapture';
import { analyzePhoto } from '@/services/aiAnalysis';
import { api, type Inspector, type Location, type ToolCode } from '@/services/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface InspectionFormProps {
  initialToolId?: string;
  onNavigate: (page: string) => void;
}

export function InspectionForm({ initialToolId, onNavigate }: InspectionFormProps) {
  const [selectedInspectorId, setSelectedInspectorId] = useState<string>('');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [selectedToolId, setSelectedToolId] = useState<string>(initialToolId || '');
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [selectedToolCodeId, setSelectedToolCodeId] = useState<string>('');
  const [selectedToolCode, setSelectedToolCode] = useState<ToolCode | null>(null);
  const [availableToolCodes, setAvailableToolCodes] = useState<ToolCode[]>([]);
  const [checklistResults, setChecklistResults] = useState<ChecklistItem[]>([]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeCameraIndex, setActiveCameraIndex] = useState<number | null>(null);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetIndexRef = useRef<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewAnalysis, setPreviewAnalysis] = useState<AIAnalysisResult | null>(null);

  // Master data dari database (fallback ke static)
  const [inspectorsList, setInspectorsList] = useState<Inspector[]>([]);
  const [locationsList, setLocationsList] = useState<Location[]>([]);
  const [toolsList, setToolsList] = useState<Tool[]>([]);
  const [toolCodesList, setToolCodesList] = useState<ToolCode[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [insp, loc, tools, codes] = await Promise.all([
          api.getInspectors(),
          api.getLocations(),
          api.getTools(),
          api.getToolCodes(),
        ]);
        setInspectorsList(insp);
        setLocationsList(loc);
        setToolsList(tools);
        setToolCodesList(codes);
      } catch {
        setInspectorsList(inspectorsData.filter(i => i.aktif));
        setLocationsList(locationsData);
        setToolsList(toolsData);
        setToolCodesList(toolCodesData);
      }
    })();
  }, []);

  const selectedInspector = (inspectorsList.length ? inspectorsList : inspectorsData).find(i => i.id === selectedInspectorId);
  const selectedLocation = (locationsList.length ? locationsList : locationsData).find(l => l.id === selectedLocationId);

  useEffect(() => {
    if (!selectedToolId) return;
    const getToolById = (id: string) => toolsList.length ? toolsList.find(t => t.id === id) : getToolByIdStatic(id);
    const getToolCodesByParentId = (parentId: string) => toolCodesList.length ? toolCodesList.filter(tc => tc.parentToolId === parentId) : getToolCodesByParentIdStatic(parentId);
    const tool = getToolById(selectedToolId);
    if (tool) {
      setSelectedTool(tool);
      setSelectedToolCodeId('');
      setSelectedToolCode(null);
      setAvailableToolCodes(getToolCodesByParentId(tool.id));
      setChecklistResults(tool.checklist.map(item => ({
        ...item,
        status: null,
        foto: undefined,
        fotoAnalisis: undefined,
      })));
    }
  }, [selectedToolId, toolsList, toolCodesList]);

  useEffect(() => {
    if (selectedToolCodeId) {
      const list = toolCodesList.length ? toolCodesList : toolCodesData;
      setSelectedToolCode(list.find(tc => tc.id === selectedToolCodeId) || null);
    } else {
      setSelectedToolCode(null);
    }
  }, [selectedToolCodeId, toolCodesList]);

  // Update status checklist item
  const updateChecklistStatus = (index: number, status: 'ok' | 'tidak_ok') => {
    setChecklistResults(prev => 
      prev.map((item, i) => i === index ? { ...item, status } : item)
    );
  };

  // Update keterangan checklist item
  const updateChecklistNote = (index: number, keterangan: string) => {
    setChecklistResults(prev => 
      prev.map((item, i) => i === index ? { ...item, keterangan } : item)
    );
  };

  // Handle foto capture: simpan foto + analisis AI, dan set OK/NOK dari hasil AI
  const handlePhotoCapture = (index: number, imageBase64: string, analysis: AIAnalysisResult) => {
    const statusFromAi: 'ok' | 'tidak_ok' = analysis.isValid ? 'ok' : 'tidak_ok';
    setChecklistResults(prev =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              foto: imageBase64,
              fotoAnalisis: analysis,
              status: statusFromAi,
            }
          : item
      )
    );
    setActiveCameraIndex(null);
    toast.success(`Foto disimpan. Checklist otomatis: ${statusFromAi === 'ok' ? 'OK' : 'NOK'} (dari AI).`);
  };

  // Reanalyze photo: perbarui analisis AI dan set OK/NOK dari hasil AI
  const reanalyzePhoto = async (index: number) => {
    const item = checklistResults[index];
    if (!item.foto) return;
    toast.loading('Menganalisis ulang...');
    try {
      const result = await analyzePhoto(
        item.foto,
        item.komponen,
        item.kriteria,
        selectedTool?.nama
      );
      const statusFromAi: 'ok' | 'tidak_ok' = result.isValid ? 'ok' : 'tidak_ok';
      setChecklistResults((prev) =>
        prev.map((it, i) =>
          i === index ? { ...it, fotoAnalisis: result, status: statusFromAi } : it
        )
      );
      toast.dismiss();
      toast.success(`Analisis selesai. Checklist: ${statusFromAi === 'ok' ? 'OK' : 'NOK'}.`);
    } catch (error) {
      toast.dismiss();
      toast.error('Gagal menganalisis');
    }
  };

  // Trigger upload file input untuk checklist index tertentu
  const handlePhotoUploadClick = (index: number) => {
    if (uploadingIndex !== null) return;
    uploadTargetIndexRef.current = index;
    fileInputRef.current?.click();
  };

  // Handle file dipilih: baca sebagai base64, analisis AI, simpan ke checklist
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const index = uploadTargetIndexRef.current;
    uploadTargetIndexRef.current = null;
    e.target.value = '';
    if (index == null || index < 0 || index >= checklistResults.length) return;
    if (!file || !file.type.startsWith('image/')) {
      if (file !== undefined) toast.error('Pilih file gambar (JPG, PNG, dll)');
      return;
    }
    setUploadingIndex(index);
    toast.loading('Menganalisis foto...');
    const reader = new FileReader();
    reader.onload = async () => {
      const imageBase64 = reader.result as string;
      try {
        const result = await analyzePhoto(
          imageBase64,
          checklistResults[index].komponen,
          checklistResults[index].kriteria,
          selectedTool?.nama
        );
        handlePhotoCapture(index, imageBase64, result);
        toast.dismiss();
        toast.success('Foto berhasil diunggah dan dianalisis');
      } catch (err) {
        toast.dismiss();
        toast.error('Gagal menganalisis foto');
      } finally {
        setUploadingIndex(null);
      }
    };
    reader.onerror = () => {
      toast.dismiss();
      toast.error('Gagal membaca file');
      setUploadingIndex(null);
    };
    reader.readAsDataURL(file);
  };

  // Hitung overall status
  const overallStatus: 'layak' | 'tidak_layak' = 
    checklistResults.some(item => item.status === 'tidak_ok') ? 'tidak_layak' : 'layak';

  // Hitung progress
  const checkedCount = checklistResults.filter(item => item.status !== null).length;
  const photoCount = checklistResults.filter(item => item.foto !== undefined).length;
  const progress = checklistResults.length > 0 ? (checkedCount / checklistResults.length) * 100 : 0;

  // Submit form
  const handleSubmit = async () => {
    // Validasi
    if (!selectedInspectorId) {
      toast.error('Pilih pemeriksa');
      return;
    }
    if (!selectedLocationId) {
      toast.error('Pilih lokasi pemeriksaan');
      return;
    }
    if (!selectedTool) {
      toast.error('Pilih alat yang akan diperiksa');
      return;
    }
    if (availableToolCodes.length > 0 && !selectedToolCodeId) {
      toast.error('Pilih kode spesifik alat');
      return;
    }
    if (checklistResults.some(item => item.status === null)) {
      toast.error('Lengkapi semua item checklist');
      return;
    }

    setIsSubmitting(true);

    // Buat record pemeriksaan
    const now = new Date();
    const inspectionRecord: InspectionRecord = {
      id: `INS-${Date.now()}`,
      toolId: selectedTool.id,
      toolName: selectedTool.nama,
      toolCodeId: selectedToolCode?.id,
      toolCodeKode: selectedToolCode?.kode,
      toolCodeDetail: selectedToolCode ? `${selectedToolCode.nama} (${selectedToolCode.merek})` : undefined,
      category: selectedTool.kategori,
      inspectorId: selectedInspectorId,
      inspectorName: selectedInspector?.nama || '',
      locationId: selectedLocationId,
      locationName: selectedLocation?.nama || '',
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().split(' ')[0].slice(0, 5),
      results: checklistResults,
      overallStatus,
      notes
    };

    try {
      await api.createInspection(inspectionRecord);
      toast.success('Pemeriksaan berhasil disimpan!');
      setSelectedInspectorId('');
      setSelectedLocationId('');
      setSelectedToolId('');
      setSelectedTool(null);
      setSelectedToolCodeId('');
      setSelectedToolCode(null);
      setChecklistResults([]);
      setNotes('');
      onNavigate('dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan. Pastikan backend berjalan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
        aria-label="Upload foto pemeriksaan"
      />
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => onNavigate('dashboard')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Form Pemeriksaan Harian (P2H)</h1>
          <p className="text-slate-500 mt-1">Isi formulir pemeriksaan alat bantu kerja dengan foto verifikasi AI</p>
        </div>
      </div>

      {/* Form Pemeriksaan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri - Info Pemeriksaan */}
        <div className="lg:col-span-1 space-y-6">
          {/* Pemeriksa */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5" />
                Pemeriksa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="inspector">Pilih Pemeriksa *</Label>
                <Select value={selectedInspectorId} onValueChange={setSelectedInspectorId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih nama pemeriksa" />
                  </SelectTrigger>
                  <SelectContent>
                    {(inspectorsList.length ? inspectorsList : inspectorsData.filter(i => i.aktif)).map((inspector) => (
                      <SelectItem key={inspector.id} value={inspector.id}>
                        <div className="flex flex-col">
                          <span>{inspector.nama}</span>
                          <span className="text-xs text-slate-500">
                            {inspector.jabatan} - {inspector.departemen}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedInspector && (
                <div className="p-3 bg-slate-50 rounded-lg text-sm">
                  <p><span className="text-slate-500">NIK:</span> {selectedInspector.nik}</p>
                  <p><span className="text-slate-500">Jabatan:</span> {selectedInspector.jabatan}</p>
                  <p><span className="text-slate-500">Departemen:</span> {selectedInspector.departemen}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lokasi */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="w-5 h-5" />
                Lokasi Pemeriksaan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="location">Pilih Lokasi *</Label>
                <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih lokasi pemeriksaan" />
                  </SelectTrigger>
                  <SelectContent>
                    {['Workshop', 'Pit Stop', 'Warehouse', 'Lapangan', 'Kantor'].map((tipe) => (
                      <div key={tipe}>
                        <div className="px-2 py-1 text-xs font-semibold text-slate-500 bg-slate-100">
                          {tipe}
                        </div>
                        {(locationsList.length ? locationsList : locationsData).filter(l => l.tipe === tipe).map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.nama}
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedLocation && (
                <div className="p-3 bg-slate-50 rounded-lg text-sm">
                  <p><span className="text-slate-500">Tipe:</span> {selectedLocation.tipe}</p>
                  {selectedLocation.keterangan && (
                    <p><span className="text-slate-500">Keterangan:</span> {selectedLocation.keterangan}</p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="date">Tanggal & Waktu</Label>
                <div className="flex items-center gap-2 p-2 border rounded-md bg-slate-50">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="text-sm">
                    {new Date().toLocaleDateString('id-ID', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Alat */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Wrench className="w-5 h-5" />
                Pilih Alat
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tool">Jenis Alat *</Label>
                <Select value={selectedToolId} onValueChange={setSelectedToolId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis alat" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {(toolsList.length ? toolsList : toolsData).map((tool) => (
                      <SelectItem key={tool.id} value={tool.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs">{tool.id}</span>
                          <span>{tool.nama}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedTool && (
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="font-medium text-slate-900">{selectedTool.nama}</p>
                  <Badge 
                    className={`mt-2 ${CATEGORY_COLORS[selectedTool.kategori]?.bg} ${CATEGORY_COLORS[selectedTool.kategori]?.text}`}
                  >
                    {selectedTool.kategori}
                  </Badge>
                  <div className="mt-2 space-y-1 text-sm">
                    <p className="text-slate-500">
                      {selectedTool.checklist.length} item checklist
                    </p>
                    <p className="text-slate-500">
                      {photoCount}/{selectedTool.checklist.length} foto diambil
                    </p>
                  </div>
                </div>
              )}

              {/* Kode Spesifik Alat (jika tersedia) */}
              {selectedTool && availableToolCodes.length > 0 && (
                <div className="space-y-2 pt-2 border-t">
                  <Label htmlFor="toolCode" className="flex items-center gap-2">
                    <Barcode className="w-4 h-4" />
                    Kode Spesifik Alat *
                  </Label>
                  <Select value={selectedToolCodeId} onValueChange={setSelectedToolCodeId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kode alat" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {availableToolCodes.map((toolCode) => (
                        <SelectItem key={toolCode.id} value={toolCode.id}>
                          <div className="flex flex-col">
                            <span className="font-mono font-medium">{toolCode.kode}</span>
                            <span className="text-xs text-slate-500">
                              {toolCode.nama} | {toolCode.merek}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {selectedToolCode && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm space-y-1">
                      <p className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-blue-600" />
                        <span className="font-medium text-blue-900">{selectedToolCode.kode}</span>
                      </p>
                      <p><span className="text-slate-500">Nama:</span> {selectedToolCode.nama}</p>
                      <p><span className="text-slate-500">Merek:</span> {selectedToolCode.merek}</p>
                      <p><span className="text-slate-500">Model:</span> {selectedToolCode.model}</p>
                      <p><span className="text-slate-500">S/N:</span> {selectedToolCode.serialNumber}</p>
                      <p><span className="text-slate-500">Tahun:</span> {selectedToolCode.tahunPembelian}</p>
                      <p>
                        <span className="text-slate-500">Kondisi:</span>{' '}
                        <Badge className={
                          selectedToolCode.kondisi === 'Baik' ? 'bg-green-500' :
                          selectedToolCode.kondisi === 'Perlu Perbaikan' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }>
                          {selectedToolCode.kondisi}
                        </Badge>
                      </p>
                      <p><span className="text-slate-500">Lokasi Simpan:</span> {selectedToolCode.lokasiSimpan}</p>
                    </div>
                  )}
                </div>
              )}

              {selectedTool && availableToolCodes.length === 0 && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
                  <p className="text-yellow-700">
                    <AlertCircle className="w-4 h-4 inline mr-1" />
                    Tidak ada kode spesifik untuk alat ini
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Kolom Kanan - Checklist dengan Foto */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5" />
                    Checklist Pemeriksaan
                  </CardTitle>
                  <CardDescription>
                    {selectedTool 
                      ? `Periksa setiap komponen ${selectedTool.nama}` 
                      : 'Pilih alat terlebih dahulu'}
                  </CardDescription>
                </div>
                {selectedTool && (
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Progress</p>
                    <p className="text-2xl font-bold text-blue-600">{Math.round(progress)}%</p>
                  </div>
                )}
              </div>
              
              {/* Progress Bar */}
              {selectedTool && (
                <div className="w-full bg-slate-200 rounded-full h-2 mt-4">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </CardHeader>

            <CardContent>
              {!selectedTool ? (
                <div className="text-center py-12 text-slate-400">
                  <Wrench className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">Pilih alat dari dropdown di sebelah kiri</p>
                  <p className="text-sm">Untuk memulai pemeriksaan</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {checklistResults.map((item, index) => (
                    <div 
                      key={index}
                      className={`p-4 border rounded-lg transition-all ${
                        item.status === 'ok' ? 'border-green-300 bg-green-50' :
                        item.status === 'tidak_ok' ? 'border-red-300 bg-red-50' :
                        'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-medium text-slate-600">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{item.komponen}</p>
                          <p className="text-sm text-slate-500 mt-1">{item.kriteria}</p>
                          
                          {/* Foto Section */}
                          <div className="mt-3">
                            {!item.foto ? (
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setActiveCameraIndex(index)}
                                  className="gap-2"
                                  disabled={uploadingIndex !== null}
                                >
                                  <Camera className="w-4 h-4" />
                                  Ambil Foto
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handlePhotoUploadClick(index)}
                                  className="gap-2"
                                  disabled={uploadingIndex !== null}
                                >
                                  {uploadingIndex === index ? (
                                    <>
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                      Menganalisis...
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-4 h-4" />
                                      Upload Foto
                                    </>
                                  )}
                                </Button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <div 
                                    className="w-20 h-20 rounded-lg overflow-hidden cursor-pointer border-2 border-blue-300 hover:border-blue-500 transition-colors"
                                    onClick={() => {
                                      setPreviewImage(item.foto!);
                                      setPreviewAnalysis(item.fotoAnalisis || null);
                                    }}
                                  >
                                    <img 
                                      src={item.foto} 
                                      alt={`Foto ${item.komponen}`}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    {item.fotoAnalisis && (
                                      <div className={`text-sm ${
                                        item.fotoAnalisis.isValid ? 'text-green-700' : 'text-amber-800'
                                      }`}>
                                        <div className="flex items-center gap-1">
                                          {item.fotoAnalisis.isValid ? (
                                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                                          ) : (
                                            <AlertCircle className="w-4 h-4 shrink-0" />
                                          )}
                                          <span className="font-medium">
                                            {item.fotoAnalisis.isValid ? 'Terverifikasi AI' : 'Perlu Dicek'}
                                          </span>
                                        </div>
                                        <p className="text-slate-700 mt-1 font-medium">
                                          {item.fotoAnalisis.message}
                                        </p>
                                        {item.fotoAnalisis.description && (
                                          <p className="text-xs text-slate-600 mt-1">
                                            <span className="font-medium">Yang terlihat:</span>{' '}
                                            {item.fotoAnalisis.description}
                                          </p>
                                        )}
                                        {item.fotoAnalisis.toolMatch === false && item.fotoAnalisis.toolMatchReason && (
                                          <p className="text-xs text-amber-700 mt-1 bg-amber-50 px-2 py-1 rounded">
                                            <span className="font-medium">Alat tidak sesuai:</span>{' '}
                                            {item.fotoAnalisis.toolMatchReason}
                                          </p>
                                        )}
                                        {item.fotoAnalisis.conditionValid === false && item.fotoAnalisis.conditionReason && (
                                          <p className="text-xs text-amber-700 mt-1 bg-amber-50 px-2 py-1 rounded">
                                            <span className="font-medium">Kondisi:</span>{' '}
                                            {item.fotoAnalisis.conditionReason}
                                          </p>
                                        )}
                                        <p className="text-xs text-slate-500 mt-1">
                                          Confidence: {item.fotoAnalisis.confidence.toFixed(1)}%
                                        </p>
                                        {item.fotoAnalisis.detectedObjects?.length > 0 && (
                                          <div className="flex flex-wrap gap-1 mt-1">
                                            {item.fotoAnalisis.detectedObjects.slice(0, 5).map((obj, i) => (
                                              <Badge key={i} variant="secondary" className="text-xs">
                                                {obj}
                                              </Badge>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setActiveCameraIndex(index)}
                                    disabled={uploadingIndex !== null}
                                  >
                                    <Camera className="w-3 h-3 mr-1" />
                                    Ganti Foto
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePhotoUploadClick(index)}
                                    disabled={uploadingIndex !== null}
                                  >
                                    {uploadingIndex === index ? (
                                      <>
                                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                        Menganalisis...
                                      </>
                                    ) : (
                                      <>
                                        <Upload className="w-3 h-3 mr-1" />
                                        Upload Ganti
                                      </>
                                    )}
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => reanalyzePhoto(index)}
                                    disabled={uploadingIndex !== null}
                                  >
                                    <Sparkles className="w-3 h-3 mr-1" />
                                    Analisis Ulang
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                          
                          {item.status === 'tidak_ok' && (
                            <div className="mt-3">
                              <Textarea
                                placeholder="Jelaskan masalah yang ditemukan..."
                                value={item.keterangan || ''}
                                onChange={(e) => updateChecklistNote(index, e.target.value)}
                                className="text-sm"
                                rows={2}
                              />
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={item.status === 'ok' ? 'default' : 'outline'}
                            onClick={() => updateChecklistStatus(index, 'ok')}
                            className={item.status === 'ok' ? 'bg-green-600 hover:bg-green-700' : ''}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            OK
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={item.status === 'tidak_ok' ? 'default' : 'outline'}
                            onClick={() => updateChecklistStatus(index, 'tidak_ok')}
                            className={item.status === 'tidak_ok' ? 'bg-red-600 hover:bg-red-700' : ''}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            NOK
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>

            {selectedTool && (
              <CardFooter className="flex-col gap-4 border-t pt-6">
                {/* Hasil Keseluruhan */}
                <div className={`w-full p-4 rounded-lg flex items-center justify-between ${
                  overallStatus === 'layak' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <div className="flex items-center gap-3">
                    {overallStatus === 'layak' ? (
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-red-600" />
                    )}
                    <div>
                      <p className="font-medium text-slate-900">Hasil Pemeriksaan</p>
                      <p className={`text-lg font-bold ${
                        overallStatus === 'layak' ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {overallStatus === 'layak' ? 'LAYAK PAKAI' : 'TIDAK LAYAK PAKAI'}
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant={overallStatus === 'layak' ? 'default' : 'destructive'}
                    className={`text-sm px-4 py-2 ${overallStatus === 'layak' ? 'bg-green-600' : ''}`}
                  >
                    {overallStatus === 'layak' ? '✓ LAYAK' : '✗ TIDAK LAYAK'}
                  </Badge>
                </div>

                {/* Catatan Tambahan */}
                <div className="w-full">
                  <Label htmlFor="notes">Catatan Tambahan (Opsional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Tambahkan catatan jika diperlukan..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-2"
                    rows={3}
                  />
                </div>

                {/* Tombol Submit */}
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg"
                  onClick={handleSubmit}
                  disabled={isSubmitting || progress < 100}
                >
                  <Save className="w-5 h-5 mr-2" />
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Pemeriksaan'}
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>

      {/* Camera Modal */}
      {activeCameraIndex !== null && selectedTool && (
        <CameraCapture
          komponen={checklistResults[activeCameraIndex]?.komponen || ''}
          kriteria={checklistResults[activeCameraIndex]?.kriteria || ''}
          toolName={selectedTool.nama}
          onCapture={(image, analysis) => handlePhotoCapture(activeCameraIndex, image, analysis)}
          onCancel={() => setActiveCameraIndex(null)}
        />
      )}

      {/* Preview Modal */}
      <Dialog open={!!previewImage} onOpenChange={() => { setPreviewImage(null); setPreviewAnalysis(null); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Preview Foto</DialogTitle>
          </DialogHeader>
          {previewImage && (
            <div className="space-y-4">
              <div className="rounded-lg overflow-hidden">
                <img src={previewImage} alt="Preview" className="w-full" />
              </div>
              {previewAnalysis && (
                <div className={`p-4 rounded-lg ${
                  previewAnalysis.isValid ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    <span className="font-medium">Analisis AI</span>
                  </div>
                  <p className="text-sm font-medium text-slate-800">{previewAnalysis.message}</p>
                  {previewAnalysis.description && (
                    <p className="text-sm text-slate-600 mt-2">
                      <span className="font-medium">Yang terlihat di gambar:</span>{' '}
                      {previewAnalysis.description}
                    </p>
                  )}
                  {previewAnalysis.toolMatch === false && previewAnalysis.toolMatchReason && (
                    <p className="text-sm text-amber-800 mt-2 bg-amber-100 px-2 py-1.5 rounded">
                      <span className="font-medium">Alat tidak sesuai:</span>{' '}
                      {previewAnalysis.toolMatchReason}
                    </p>
                  )}
                  {previewAnalysis.conditionValid === false && previewAnalysis.conditionReason && (
                    <p className="text-sm text-amber-800 mt-2 bg-amber-100 px-2 py-1.5 rounded">
                      <span className="font-medium">Kondisi:</span>{' '}
                      {previewAnalysis.conditionReason}
                    </p>
                  )}
                  {previewAnalysis.detectedObjects?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {previewAnalysis.detectedObjects.map((obj, i) => (
                        <Badge key={i} variant="secondary">{obj}</Badge>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-slate-500 mt-2">
                    Confidence: {previewAnalysis.confidence.toFixed(1)}%
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
