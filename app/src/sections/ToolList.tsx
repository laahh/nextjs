import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Wrench,
  Filter,
  ClipboardCheck,
  Info,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { toolsData, categories as categoriesStatic } from '@/data/tools';
import type { Tool } from '@/types';
import { CATEGORY_COLORS } from '@/types';
import { api } from '@/services/api';
import { toast } from 'sonner';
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

interface ToolListProps {
  onNavigate: (page: string, toolId?: string) => void;
}

type FormMode = 'create' | 'edit' | null;

export function ToolList({ onNavigate }: ToolListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [toolsList, setToolsList] = useState<Tool[]>([]);
  const [categoriesList, setCategoriesList] = useState<string[]>([]);
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [formSaving, setFormSaving] = useState(false);
  const [form, setForm] = useState<{ id: string; nama: string; kategori: string; checklist: { komponen: string; kriteria: string }[] }>({
    id: '',
    nama: '',
    kategori: '',
    checklist: [{ komponen: '', kriteria: '' }],
  });

  const loadTools = async () => {
    try {
      const [tools, cats] = await Promise.all([api.getTools(), api.getCategories()]);
      setToolsList(tools);
      setCategoriesList(cats.length ? cats : categoriesStatic);
    } catch {
      setToolsList(toolsData);
      setCategoriesList(categoriesStatic);
    }
  };

  useEffect(() => {
    loadTools();
  }, []);

  const tools = toolsList.length ? toolsList : toolsData;
  const categories = categoriesList.length ? categoriesList : categoriesStatic;
  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || tool.kategori === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  const toolsByCategory = categories.map(cat => ({
    category: cat,
    tools: tools.filter(t => t.kategori === cat),
    count: tools.filter(t => t.kategori === cat).length,
  }));

  const openCreate = () => {
    setForm({
      id: '',
      nama: '',
      kategori: categories[0] || 'Common Tools',
      checklist: [{ komponen: '', kriteria: '' }],
    });
    setFormMode('create');
  };

  const openEdit = (tool: Tool) => {
    setForm({
      id: tool.id,
      nama: tool.nama,
      kategori: tool.kategori,
      checklist: tool.checklist.length ? tool.checklist.map(c => ({ komponen: c.komponen, kriteria: c.kriteria })) : [{ komponen: '', kriteria: '' }],
    });
    setFormMode('edit');
    setSelectedTool(null);
  };

  const closeForm = () => {
    setFormMode(null);
  };

  const addChecklistRow = () => {
    setForm(f => ({ ...f, checklist: [...f.checklist, { komponen: '', kriteria: '' }] }));
  };

  const removeChecklistRow = (index: number) => {
    setForm(f => ({ ...f, checklist: f.checklist.filter((_, i) => i !== index) }));
  };

  const updateChecklistRow = (index: number, field: 'komponen' | 'kriteria', value: string) => {
    setForm(f => ({
      ...f,
      checklist: f.checklist.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    }));
  };

  const handleSubmitForm = async () => {
    if (!form.nama.trim()) {
      toast.error('Nama alat wajib diisi');
      return;
    }
    if (!form.kategori) {
      toast.error('Pilih kategori');
      return;
    }
    const checklist = form.checklist.filter(c => c.komponen.trim() || c.kriteria.trim());
    if (checklist.length === 0) {
      toast.error('Minimal satu item checklist');
      return;
    }
    setFormSaving(true);
    try {
      if (formMode === 'create') {
        await api.createTool({
          id: form.id.trim() || undefined,
          nama: form.nama.trim(),
          kategori: form.kategori,
          checklist: checklist.map(c => ({ komponen: c.komponen.trim(), kriteria: c.kriteria.trim() })),
        });
        toast.success('Alat berhasil ditambah');
      } else {
        await api.updateTool(form.id, {
          nama: form.nama.trim(),
          kategori: form.kategori,
          checklist: checklist.map(c => ({ komponen: c.komponen.trim(), kriteria: c.kriteria.trim() })),
        });
        toast.success('Alat berhasil diubah');
      }
      await loadTools();
      closeForm();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Gagal menyimpan');
    } finally {
      setFormSaving(false);
    }
  };

  const handleDelete = async (tool: Tool) => {
    if (!confirm(`Hapus alat "${tool.nama}"? Kode alat dan riwayat terkait bisa terpengaruh.`)) return;
    try {
      await api.deleteTool(tool.id);
      toast.success('Alat berhasil dihapus');
      setSelectedTool(null);
      await loadTools();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Gagal menghapus');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daftar Alat Bantu Kerja</h1>
          <p className="text-slate-500 mt-1">{tools.length} alat tersedia dari {categories.length} kategori</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Cari alat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Alat
          </Button>
        </div>
      </div>

      {/* Tabs Kategori */}
      <Tabs defaultValue="all" className="w-full" onValueChange={setSelectedCategory}>
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 w-full">
          <TabsTrigger value="all">
            Semua
            <Badge variant="secondary" className="ml-2">{tools.length}</Badge>
          </TabsTrigger>
          {toolsByCategory.map(({ category, count }) => (
            <TabsTrigger key={category} value={category} className="text-xs">
              {category.split(' ')[0]}
              <Badge variant="secondary" className="ml-1 text-xs">{count}</Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <ToolsTable 
            tools={filteredTools} 
            onSelectTool={setSelectedTool}
            onInspect={(toolId) => onNavigate('inspection', toolId)}
            onEdit={openEdit}
          />
        </TabsContent>

        {toolsByCategory.map(({ category, tools: catTools }) => (
          <TabsContent key={category} value={category} className="mt-6">
            <ToolsTable 
              tools={catTools.filter(t => 
                t.nama.toLowerCase().includes(searchQuery.toLowerCase())
              )} 
              onSelectTool={setSelectedTool}
              onInspect={(toolId) => onNavigate('inspection', toolId)}
              onEdit={openEdit}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Dialog Detail Alat */}
      <Dialog open={!!selectedTool} onOpenChange={() => setSelectedTool(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Wrench className="w-6 h-6 text-blue-600" />
              {selectedTool?.nama}
            </DialogTitle>
          </DialogHeader>
          
          {selectedTool && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Badge 
                  className={`${CATEGORY_COLORS[selectedTool.kategori]?.bg} ${CATEGORY_COLORS[selectedTool.kategori]?.text} ${CATEGORY_COLORS[selectedTool.kategori]?.border}`}
                  variant="outline"
                >
                  {selectedTool.kategori}
                </Badge>
                <span className="text-sm text-slate-500">ID: {selectedTool.id}</span>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4" />
                  Checklist Pemeriksaan
                </h3>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead className="w-12">No</TableHead>
                        <TableHead>Komponen</TableHead>
                        <TableHead>Kriteria Pemeriksaan</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedTool.checklist.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">{idx + 1}</TableCell>
                          <TableCell>{item.komponen}</TableCell>
                          <TableCell className="text-slate-600">{item.kriteria}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => {
                    setSelectedTool(null);
                    onNavigate('inspection', selectedTool.id);
                  }}
                >
                  <ClipboardCheck className="w-4 h-4 mr-2" />
                  Periksa Alat Ini
                </Button>
                <Button variant="outline" onClick={() => selectedTool && openEdit(selectedTool)}>
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => selectedTool && handleDelete(selectedTool)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Hapus
                </Button>
                <Button variant="outline" onClick={() => setSelectedTool(null)}>
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Form Tambah/Edit Alat */}
      <Dialog open={formMode !== null} onOpenChange={() => !formSaving && closeForm()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{formMode === 'create' ? 'Tambah Alat Bantu Kerja' : 'Edit Alat'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {formMode === 'create' && (
              <div className="space-y-2">
                <Label>ID Alat (opsional)</Label>
                <Input
                  placeholder="Contoh: COM-099"
                  value={form.id}
                  onChange={e => setForm(f => ({ ...f, id: e.target.value }))}
                />
                <p className="text-xs text-slate-500">Kosongkan untuk ID otomatis</p>
              </div>
            )}
            {formMode === 'edit' && (
              <div className="space-y-2">
                <Label>ID Alat</Label>
                <p className="font-mono text-sm text-slate-600">{form.id}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Nama Alat *</Label>
              <Input
                placeholder="Nama alat"
                value={form.nama}
                onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Kategori *</Label>
              <Select value={form.kategori} onValueChange={v => setForm(f => ({ ...f, kategori: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Checklist Pemeriksaan *</Label>
                <Button type="button" variant="outline" size="sm" onClick={addChecklistRow}>
                  <Plus className="w-4 h-4 mr-1" />
                  Tambah Item
                </Button>
              </div>
              <div className="space-y-2 border rounded-lg p-3 bg-slate-50 max-h-60 overflow-y-auto">
                {form.checklist.map((row, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <Input
                      placeholder="Komponen"
                      value={row.komponen}
                      onChange={e => updateChecklistRow(idx, 'komponen', e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      placeholder="Kriteria"
                      value={row.kriteria}
                      onChange={e => updateChecklistRow(idx, 'kriteria', e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-600 shrink-0"
                      onClick={() => removeChecklistRow(idx)}
                      disabled={form.checklist.length <= 1}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={closeForm} disabled={formSaving}>
                Batal
              </Button>
              <Button onClick={handleSubmitForm} disabled={formSaving}>
                {formSaving ? 'Menyimpan...' : formMode === 'create' ? 'Simpan' : 'Update'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Komponen tabel alat
interface ToolsTableProps {
  tools: Tool[];
  onSelectTool: (tool: Tool) => void;
  onInspect: (toolId: string) => void;
  onEdit: (tool: Tool) => void;
}

function ToolsTable({ tools, onSelectTool, onInspect, onEdit }: ToolsTableProps) {
  if (tools.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <Filter className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>Tidak ada alat yang ditemukan</p>
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-24">ID</TableHead>
                <TableHead>Nama Alat</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="w-32">Checklist</TableHead>
                <TableHead className="w-40 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tools.map((tool) => (
                <TableRow key={tool.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm">{tool.id}</TableCell>
                  <TableCell className="font-medium">{tool.nama}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline"
                      className={`${CATEGORY_COLORS[tool.kategori]?.bg} ${CATEGORY_COLORS[tool.kategori]?.text} ${CATEGORY_COLORS[tool.kategori]?.border}`}
                    >
                      {tool.kategori}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600">
                      {tool.checklist.length} item
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => onSelectTool(tool)} title="Detail">
                        <Info className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => onEdit(tool)} title="Edit">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onInspect(tool.id)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <ClipboardCheck className="w-4 h-4 mr-1" />
                        Periksa
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
