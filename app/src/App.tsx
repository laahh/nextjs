import { useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { Navigation } from '@/sections/Navigation';
import { Dashboard } from '@/sections/Dashboard';
import { ToolList } from '@/sections/ToolList';
import { InspectionForm } from '@/sections/InspectionForm';
import { History } from '@/sections/History';
import { Footer } from '@/sections/Footer';

type Page = 'dashboard' | 'tools' | 'inspection' | 'history';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedToolId, setSelectedToolId] = useState<string | undefined>();

  const handleNavigate = (page: string, toolId?: string) => {
    if (toolId) {
      setSelectedToolId(toolId);
    }
    setCurrentPage(page as Page);
    window.scrollTo(0, 0);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'tools':
        return <ToolList onNavigate={handleNavigate} />;
      case 'inspection':
        return <InspectionForm initialToolId={selectedToolId} onNavigate={handleNavigate} />;
      case 'history':
        return <History onNavigate={handleNavigate} />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Toaster position="top-right" richColors />
      <Navigation currentPage={currentPage} onNavigate={handleNavigate} />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {renderPage()}
      </main>

      <Footer />
    </div>
  );
}

export default App;
