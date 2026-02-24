import { Wrench, FileText, Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-white border-t mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
              <Wrench className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Tools Inspection App</p>
              <p className="text-xs text-slate-500">Sistem Pemeriksaan Alat Bantu Kerja</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>Dokumen: S-CMP-05.01</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Prosedur: P-CMP-05</span>
            </div>
          </div>

          <div className="text-xs text-slate-400 text-center md:text-right">
            <p>© 2025 PT. Berau Coal</p>
            <p>Green Mining System</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
