import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Wrench, 
  ClipboardCheck, 
  Calendar, 
  TrendingUp, 
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  BarChart3,
  Camera
} from 'lucide-react';
import { toolsData, categories as categoriesStatic } from '@/data/tools';
import type { InspectionRecord, Tool } from '@/types';
import { CATEGORY_COLORS } from '@/types';
import { api } from '@/services/api';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [inspections, setInspections] = useState<InspectionRecord[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [, setLoading] = useState(true);
  const [toolsList, setToolsList] = useState<Tool[]>([]);
  const [categoriesList, setCategoriesList] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [data, tools, cats] = await Promise.all([
          api.getInspections(),
          api.getTools().catch(() => []),
          api.getCategories().catch(() => []),
        ]);
        if (!cancelled) {
          setInspections(data);
          setTodayCount(data.filter((i: InspectionRecord) => i.date === new Date().toISOString().split('T')[0]).length);
          setToolsList(tools.length ? tools : toolsData);
          setCategoriesList(cats.length ? cats : categoriesStatic);
        }
      } catch {
        if (!cancelled) {
          setInspections([]);
          setToolsList(toolsData);
          setCategoriesList(categoriesStatic);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const categories = categoriesList.length ? categoriesList : categoriesStatic;
  const totalTools = toolsList.length;
  const totalInspections = inspections.length;
  const totalPhotos = inspections.reduce((acc, ins) => acc + ins.results.filter(r => r.foto).length, 0);
  const categoryStats = categories.map(cat => ({
    category: cat,
    tools: (toolsList.length ? toolsList : toolsData).filter(t => t.kategori === cat).length,
    inspections: inspections.filter(i => i.category === cat).length,
  }));

  // Ambil 5 pemeriksaan terakhir
  const recentInspections = inspections.slice(-5).reverse();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Pemeriksaan Alat</h1>
          <p className="text-slate-500 mt-1">Sistem pemeriksaan harian alat bantu kerja (P2H)</p>
        </div>
        <Button 
          onClick={() => onNavigate('inspection')}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <ClipboardCheck className="w-4 h-4 mr-2" />
          Mulai Pemeriksaan
        </Button>
      </div>

      {/* Statistik Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Alat</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{totalTools}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Wrench className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">{categories.length} kategori alat</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Pemeriksaan Hari Ini</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{todayCount}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Pemeriksaan</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{totalInspections}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <ClipboardCheck className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">Semua waktu</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Tingkat Kelayakan</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {totalInspections > 0 
                    ? Math.round((inspections.filter(i => i.overallStatus === 'layak').length / totalInspections) * 100)
                    : 0}%
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">Rata-rata kelayakan alat</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-pink-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Foto</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{totalPhotos}</p>
              </div>
              <div className="p-3 bg-pink-100 rounded-full">
                <Camera className="w-6 h-6 text-pink-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">Foto terverifikasi AI</p>
          </CardContent>
        </Card>
      </div>

      {/* Statistik per Kategori */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Statistik per Kategori
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categoryStats.map((stat) => {
              const colors = CATEGORY_COLORS[stat.category] || CATEGORY_COLORS['Common Tools'];
              return (
                <div 
                  key={stat.category}
                  className={`p-4 rounded-lg border ${colors.border} ${colors.bg} cursor-pointer hover:shadow-md transition-shadow`}
                  onClick={() => onNavigate('tools')}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm font-medium ${colors.text}`}>{stat.category}</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">{stat.tools}</p>
                      <p className="text-xs text-slate-500 mt-1">{stat.inspections} x diperiksa</p>
                    </div>
                    <ArrowRight className={`w-5 h-5 ${colors.text}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Pemeriksaan Terakhir */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5" />
            Pemeriksaan Terakhir
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('history')}>
            Lihat Semua
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentInspections.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Belum ada pemeriksaan</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => onNavigate('inspection')}
              >
                Mulai Pemeriksaan Pertama
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentInspections.map((inspection) => (
                <div 
                  key={inspection.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${
                      inspection.overallStatus === 'layak' 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {inspection.overallStatus === 'layak' 
                        ? <CheckCircle2 className="w-5 h-5" />
                        : <AlertCircle className="w-5 h-5" />
                      }
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{inspection.toolName}</p>
                      <p className="text-sm text-slate-500">
                        {inspection.inspectorName} • {inspection.date} • {inspection.time}
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant={inspection.overallStatus === 'layak' ? 'default' : 'destructive'}
                    className={inspection.overallStatus === 'layak' ? 'bg-green-500' : ''}
                  >
                    {inspection.overallStatus === 'layak' ? 'Layak' : 'Tidak Layak'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
