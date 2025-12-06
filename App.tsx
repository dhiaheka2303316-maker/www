import React, { useState } from 'react';
import { BondSimulator } from './components/BondSimulator';
import { InfoPanel } from './components/InfoPanel';
import { Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [analysisText, setAnalysisText] = useState<string>("Welcome to the Chemistry Lab! Start by dragging atoms onto the canvas.");
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen bg-slate-900 text-slate-100 overflow-hidden relative">
      
      {/* Main Content Area */}
      <main className="flex-grow h-full relative flex flex-col">
        {/* Header/Title for Mobile */}
        <header className="md:hidden h-14 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-4 z-30">
           <h1 className="font-bold text-indigo-400">ChemBond</h1>
           <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="text-slate-300">
             {isSidebarOpen ? <X /> : <Menu />}
           </button>
        </header>

        <div className="flex-grow relative h-full">
            <BondSimulator onAnalysisUpdate={(text) => {
                setAnalysisText(text);
                // On mobile, auto-open sidebar when analysis arrives
                if (window.innerWidth < 768) setSidebarOpen(true);
            }} />
        </div>
      </main>

      {/* Sidebar / Info Panel */}
      <aside 
        className={`
          fixed inset-y-0 right-0 z-40 w-80 bg-slate-800 shadow-2xl transform transition-transform duration-300 ease-in-out
          md:relative md:transform-none md:w-96 md:block
          ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
        `}
      >
        <div className="h-full w-full">
            <InfoPanel content={analysisText} />
        </div>
        
        {/* Mobile Overlay to close sidebar */}
        {isSidebarOpen && (
            <button 
                className="absolute top-4 right-full mr-2 p-2 bg-slate-800 rounded-full text-white md:hidden shadow-lg"
                onClick={() => setSidebarOpen(false)}
            >
                <X size={20} />
            </button>
        )}
      </aside>

      {/* Overlay for mobile when sidebar is open */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
