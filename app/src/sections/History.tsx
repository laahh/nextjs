import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  History as HistoryIcon, 
  Search, 
  Calendar,
  User,
  MapPin,
  CheckCircle2,
  XCircle,
  Download,
  Trash2,
  Eye,
  FileSpreadsheet,
  Camera,
  Sparkles,
  Barcode
} from 'lucide-react';
import type { InspectionRecord } from '@/types';
import { CATEGORY_COLORS } from '@/types';
import { categories as categoriesStatic } from '@/data/tools';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { api } from '@/services/api';

interface HistoryProps {
  onNavigate: (page: string) => void;
}

export function History({ onNavigate }: HistoryProps) {
  const [inspections, setInspections] = useState<InspectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedInspection, setSelectedInspection] = useState<InspectionRecord | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<{image: string; komponen: string; analysis?: any} | null>(null);

  const loadInspections = async () => {
    setLoading(true);
    try {
      const data = await api.getInspections();
      setInspections(data);
    } catch {
      toast.error('Gagal memuat riwayat. Pastikan backend berjalan.');
      setInspections([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInspections();
  }, []);

  // Filter inspections
  const filteredInspections = inspections.filter(inspection => {
    const matchesSearch = 
      inspection.toolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inspection.inspectorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inspection.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inspection.toolCodeKode && inspection.toolCodeKode.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || inspection.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || inspection.overallStatus === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Hapus pemeriksaan
  const deleteInspection = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus pemeriksaan ini?')) return;
    try {
      await api.deleteInspection(id);
      setInspections((prev) => prev.filter((i) => i.id !== id));
      setSelectedInspection(null);
      toast.success('Pemeriksaan berhasil dihapus');
    } catch {
      toast.error('Gagal menghapus pemeriksaan');
    }
  };

  // Export ke CSV
  const exportToCSV = () => {
    const headers = ['ID', 'Tanggal', 'Waktu', 'Nama Alat', 'Kode Alat', 'Kategori', 'Pemeriksa', 'Lokasi', 'Status', 'Catatan'];
    const rows = filteredInspections.map(i => [
      i.id,
      i.date,
      i.time,
      i.toolName,
      i.toolCodeKode || '-',
      i.category,
      i.inspectorName,
      i.locationName,
      i.overallStatus,
      i.notes || ''
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `pemeriksaan-alat-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    toast.success('Data berhasil diekspor ke CSV');
  };

  // Hitung statistik
  const totalInspections = inspections.length;
  const layakCount = inspections.filter(i => i.overallStatus === 'layak').length;
  const tidakLayakCount = inspections.filter(i => i.overallStatus === 'tidak_layak').length;

  // Hitung total foto
  const totalFoto = inspections.reduce((acc, ins) => {
    return acc + ins.results.filter(r => r.foto).length;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Riwayat Pemeriksaan</h1>
          <p className="text-slate-500 mt-1">{totalInspections} pemeriksaan tercatat • {totalFoto} foto tersimpan</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={() => onNavigate('inspection')} className="bg-blue-600 hover:bg-blue-700">
            Pemeriksaan Baru
          </Button>
        </div>
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Total Pemeriksaan</p>
            <p className="text-2xl font-bold">{totalInspections}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Layak Pakai</p>
            <p className="text-2xl font-bold text-green-600">{layakCount}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Tidak Layak</p>
            <p className="text-2xl font-bold text-red-600">{tidakLayakCount}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Total Foto</p>
            <p className="text-2xl font-bold text-purple-600">{totalFoto}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Cari alat, pemeriksa, lokasi, kode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Filter Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {categoriesStatic.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="layak">Layak</SelectItem>
                <SelectItem value="tidak_layak">Tidak Layak</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchQuery('');
                setFilterCategory('all');
                setFilterStatus('all');
              }}
            >
              Reset Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabel Riwayat */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Tanggal & Waktu</TableHead>
                  <TableHead>Nama Alat</TableHead>
                  <TableHead>Kode Alat</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Pemeriksa</TableHead>
                  <TableHead>Lokasi</TableHead>
                  <TableHead>Foto</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-12 text-slate-500">
                      Memuat riwayat...
                    </TableCell>
                  </TableRow>
                ) : filteredInspections.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-12 text-slate-400">
                      <HistoryIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Tidak ada data pemeriksaan</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInspections.map((inspection) => {
                    const fotoCount = inspection.results.filter(r => r.foto).length;
                    return (
                      <TableRow key={inspection.id} className="hover:bg-slate-50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <div>
                              <p className="text-sm">{inspection.date}</p>
                              <p className="text-xs text-slate-500">{inspection.time}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{inspection.toolName}</TableCell>
                        <TableCell>
                          {inspection.toolCodeKode ? (
                            <div className="flex items-center gap-1">
                              <Barcode className="w-3 h-3 text-slate-400" />
                              <span className="font-mono text-sm">{inspection.toolCodeKode}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline"
                            className={`${CATEGORY_COLORS[inspection.category]?.bg} ${CATEGORY_COLORS[inspection.category]?.text}`}
                          >
                            {inspection.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-slate-400" />
                            {inspection.inspectorName}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-slate-400" />
                            <span className="text-sm truncate max-w-[150px]">{inspection.locationName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {fotoCount > 0 ? (
                            <div className="flex items-center gap-1 text-blue-600">
                              <Camera className="w-4 h-4" />
                              <span className="text-sm font-medium">{fotoCount} foto</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={inspection.overallStatus === 'layak' ? 'default' : 'destructive'}
                            className={inspection.overallStatus === 'layak' ? 'bg-green-500' : ''}
                          >
                            {inspection.overallStatus === 'layak' ? 'Layak' : 'Tidak Layak'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedInspection(inspection)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => deleteInspection(inspection.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog Detail Pemeriksaan */}
      <Dialog open={!!selectedInspection} onOpenChange={() => setSelectedInspection(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <FileSpreadsheet className="w-6 h-6 text-blue-600" />
              Detail Pemeriksaan
            </DialogTitle>
          </DialogHeader>
          
          {selectedInspection && (
            <div className="space-y-6">
              {/* Info Header */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm text-slate-500">ID Pemeriksaan</p>
                  <p className="font-mono font-medium">{selectedInspection.id}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Tanggal & Waktu</p>
                  <p className="font-medium">{selectedInspection.date} • {selectedInspection.time}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Nama Alat</p>
                  <p className="font-medium">{selectedInspection.toolName}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Kode Alat</p>
                  <p className="font-medium">
                    {selectedInspection.toolCodeKode ? (
                      <span className="font-mono text-blue-600">{selectedInspection.toolCodeKode}</span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </p>
                  {selectedInspection.toolCodeDetail && (
                    <p className="text-xs text-slate-500">{selectedInspection.toolCodeDetail}</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-slate-500">Kategori</p>
                  <Badge 
                    className={`${CATEGORY_COLORS[selectedInspection.category]?.bg} ${CATEGORY_COLORS[selectedInspection.category]?.text}`}
                  >
                    {selectedInspection.category}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pemeriksa</p>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="font-medium">{selectedInspection.inspectorName}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Lokasi</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="font-medium">{selectedInspection.locationName}</span>
                  </div>
                </div>
              </div>

              {/* Hasil */}
              <div className={`p-4 rounded-lg flex items-center justify-between ${
                selectedInspection.overallStatus === 'layak' ? 'bg-green-100' : 'bg-red-100'
              }`}>
                <div className="flex items-center gap-3">
                  {selectedInspection.overallStatus === 'layak' ? (
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  ) : (
                    <XCircle className="w-8 h-8 text-red-600" />
                  )}
                  <div>
                    <p className="text-sm text-slate-600">Hasil Keseluruhan</p>
                    <p className={`text-xl font-bold ${
                      selectedInspection.overallStatus === 'layak' ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {selectedInspection.overallStatus === 'layak' ? 'LAYAK PAKAI' : 'TIDAK LAYAK PAKAI'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Detail Checklist dengan Foto */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  Detail Checklist & Foto Verifikasi
                </h3>
                <div className="space-y-4">
                  {selectedInspection.results.map((result, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-medium text-slate-600">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-slate-900">{result.komponen}</p>
                              <p className="text-sm text-slate-500">{result.kriteria}</p>
                            </div>
                            <Badge 
                              variant={result.status === 'ok' ? 'default' : 'destructive'}
                              className={result.status === 'ok' ? 'bg-green-500' : ''}
                            >
                              {result.status === 'ok' ? 'OK' : 'NOK'}
                            </Badge>
                          </div>
                          
                          {/* Foto */}
                          {result.foto && (
                            <div className="mt-3">
                              <div className="flex items-start gap-4">
                                <div 
                                  className="w-32 h-32 rounded-lg overflow-hidden cursor-pointer border-2 border-blue-300 hover:border-blue-500 transition-colors"
                                  onClick={() => setSelectedPhoto({
                                    image: result.foto!,
                                    komponen: result.komponen,
                                    analysis: result.fotoAnalisis
                                  })}
                                >
                                  <img 
                                    src={result.foto} 
                                    alt={`Foto ${result.komponen}`}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1">
                                  {result.fotoAnalisis && (
                                    <div className={`p-3 rounded-lg ${
                                      result.fotoAnalisis.isValid ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
                                    }`}>
                                      <div className="flex items-center gap-2 mb-1">
                                        <Sparkles className="w-4 h-4 text-purple-500" />
                                        <span className="text-sm font-medium">Analisis AI</span>
                                      </div>
                                      <p className="text-sm">{result.fotoAnalisis.message}</p>
                                      <div className="mt-2 flex flex-wrap gap-1">
                                        {result.fotoAnalisis.detectedObjects.slice(0, 4).map((obj, i) => (
                                          <Badge key={i} variant="secondary" className="text-xs">{obj}</Badge>
                                        ))}
                                      </div>
                                      <p className="text-xs text-slate-500 mt-2">
                                        Confidence: {result.fotoAnalisis.confidence.toFixed(1)}%
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {result.keterangan && (
                            <div className="mt-2 p-2 bg-yellow-50 rounded text-sm text-yellow-800">
                              <span className="font-medium">Keterangan:</span> {result.keterangan}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Catatan */}
              {selectedInspection.notes && (
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm font-medium text-yellow-800 mb-1">Catatan Tambahan</p>
                  <p className="text-yellow-700">{selectedInspection.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Photo Preview Dialog */}
      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Foto: {selectedPhoto?.komponen}</DialogTitle>
          </DialogHeader>
          {selectedPhoto && (
            <div className="space-y-4">
              <div className="rounded-lg overflow-hidden">
                <img src={selectedPhoto.image} alt={selectedPhoto.komponen} className="w-full" />
              </div>
              {selectedPhoto.analysis && (
                <div className={`p-4 rounded-lg ${
                  selectedPhoto.analysis.isValid ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    <span className="font-medium">Analisis AI</span>
                  </div>
                  <p className="text-sm">{selectedPhoto.analysis.message}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {selectedPhoto.analysis.detectedObjects.map((obj: string, i: number) => (
                      <Badge key={i} variant="secondary">{obj}</Badge>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Confidence: {selectedPhoto.analysis.confidence.toFixed(1)}%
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
