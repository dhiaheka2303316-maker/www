import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ELEMENTS, BOND_DISTANCE_THRESHOLD } from '../constants';
import { AtomInstance, Bond, BondType, SimulationState } from '../types';
import { AtomComponent } from './AtomComponent';
import { getMoleculeAnalysis } from '../services/geminiService';
import { Sparkles, Trash2, RefreshCcw, Beaker } from 'lucide-react';

interface BondSimulatorProps {
  onAnalysisUpdate: (text: string) => void;
}

export const BondSimulator: React.FC<BondSimulatorProps> = ({ onAnalysisUpdate }) => {
  const [state, setState] = useState<SimulationState>({
    atoms: [],
    bonds: [],
    selectedAtomId: null,
  });

  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // Helper to calculate bond type based on electronegativity difference
  const calculateBondType = (elem1: string, elem2: string): BondType => {
    const e1 = ELEMENTS[elem1];
    const e2 = ELEMENTS[elem2];
    const diff = Math.abs(e1.electronegativity - e2.electronegativity);

    // Simplified Pauling scale rules for HS students
    if (e1.type === 'metal' && e2.type === 'metal') return BondType.METALLIC;
    if (diff > 1.7) return BondType.IONIC;
    if (diff > 0.4) return BondType.COVALENT_POLAR;
    return BondType.COVALENT_NONPOLAR;
  };

  const handleAddAtom = (symbol: string) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const centerX = rect ? rect.width / 2 : 400;
    const centerY = rect ? rect.height / 2 : 300;

    const newAtom: AtomInstance = {
      id: crypto.randomUUID(),
      elementSymbol: symbol,
      x: centerX + (Math.random() - 0.5) * 100,
      y: centerY + (Math.random() - 0.5) * 100,
      vx: 0,
      vy: 0,
      bondedTo: [],
    };

    setState(prev => ({
      ...prev,
      atoms: [...prev.atoms, newAtom],
    }));
  };

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const atom = state.atoms.find(a => a.id === id);
    if (!atom || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    setIsDragging(true);
    setState(prev => ({ ...prev, selectedAtomId: id }));
    dragOffset.current = { x: mouseX - atom.x, y: mouseY - atom.y };
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !state.selectedAtomId || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - dragOffset.current.x;
    const y = e.clientY - rect.top - dragOffset.current.y;

    setState(prev => ({
      ...prev,
      atoms: prev.atoms.map(a => 
        a.id === prev.selectedAtomId ? { ...a, x, y } : a
      ),
    }));
  }, [isDragging, state.selectedAtomId]);

  const handleMouseUp = () => {
    if (isDragging) {
      checkBonds();
    }
    setIsDragging(false);
    // Don't clear selectedAtomId immediately to allow deletion
  };

  const checkBonds = () => {
    if (!state.selectedAtomId) return;
    const activeAtom = state.atoms.find(a => a.id === state.selectedAtomId);
    if (!activeAtom) return;

    let newBonds = [...state.bonds];
    let bondsChanged = false;

    state.atoms.forEach(other => {
      if (other.id === activeAtom.id) return;

      const dx = other.x - activeAtom.x;
      const dy = other.y - activeAtom.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const existingBondIndex = newBonds.findIndex(b => 
        (b.atom1Id === activeAtom.id && b.atom2Id === other.id) ||
        (b.atom2Id === activeAtom.id && b.atom1Id === other.id)
      );

      // Bond Formation Logic
      if (dist < BOND_DISTANCE_THRESHOLD && existingBondIndex === -1) {
        // Simple valence check (very simplified for UX - allows over-bonding but visualizes it)
        const type = calculateBondType(activeAtom.elementSymbol, other.elementSymbol);
        
        newBonds.push({
          id: crypto.randomUUID(),
          atom1Id: activeAtom.id,
          atom2Id: other.id,
          type
        });
        bondsChanged = true;
      }
      // Bond Breaking Logic (Pull apart)
      else if (dist > BOND_DISTANCE_THRESHOLD * 1.5 && existingBondIndex !== -1) {
        newBonds.splice(existingBondIndex, 1);
        bondsChanged = true;
      }
    });

    if (bondsChanged) {
      setState(prev => ({ ...prev, bonds: newBonds }));
      // Optionally trigger auto-analysis
      // triggerAnalysis(state.atoms, newBonds);
    }
  };

  const triggerAnalysis = async () => {
    setLoadingAnalysis(true);
    const result = await getMoleculeAnalysis(state.atoms, state.bonds);
    onAnalysisUpdate(result || "Could not analyze.");
    setLoadingAnalysis(false);
  };

  const handleDelete = () => {
    if (!state.selectedAtomId) return;
    setState(prev => ({
      atoms: prev.atoms.filter(a => a.id !== prev.selectedAtomId),
      bonds: prev.bonds.filter(b => b.atom1Id !== prev.selectedAtomId && b.atom2Id !== prev.selectedAtomId),
      selectedAtomId: null
    }));
  };

  const handleClear = () => {
    setState({ atoms: [], bonds: [], selectedAtomId: null });
    onAnalysisUpdate("Workspace cleared. Drag atoms to begin!");
  };

  // Render Bonds
  const renderBonds = () => {
    return state.bonds.map(bond => {
      const a1 = state.atoms.find(a => a.id === bond.atom1Id);
      const a2 = state.atoms.find(a => a.id === bond.atom2Id);
      if (!a1 || !a2) return null;

      // Determine style based on bond type
      let strokeColor = '#94a3b8'; // default slate-400
      let strokeDash = 'none';
      let strokeWidth = 4;
      
      if (bond.type === BondType.IONIC) {
        strokeColor = '#facc15'; // Yellow
        strokeDash = '10, 5';
      } else if (bond.type === BondType.COVALENT_POLAR) {
        strokeColor = '#60a5fa'; // Blue
      } else if (bond.type === BondType.COVALENT_NONPOLAR) {
        strokeColor = '#cbd5e1'; // White-ish
        strokeWidth = 6;
      }

      return (
        <g key={bond.id}>
          <line
            x1={a1.x}
            y1={a1.y}
            x2={a2.x}
            y2={a2.y}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDash}
            className="transition-all duration-300"
          />
          {/* Label for bond type in middle */}
          <text 
            x={(a1.x + a2.x) / 2} 
            y={(a1.y + a2.y) / 2} 
            fill="white" 
            fontSize="10" 
            textAnchor="middle" 
            dy="-10"
            className="bg-black/50 pointer-events-none select-none"
            style={{textShadow: '0px 0px 4px #000'}}
          >
            {bond.type}
          </text>
        </g>
      );
    });
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* Toolbar */}
      <div className="bg-slate-800 p-4 shadow-md flex items-center justify-between z-20 border-b border-slate-700">
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
          {Object.entries(ELEMENTS).map(([key, data]) => (
            <button
              key={key}
              onClick={() => handleAddAtom(key)}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-full shadow-sm hover:scale-110 transition-transform ${data.color} ${data.textColor} border border-white/10`}
              title={data.name}
            >
              <span className="font-bold">{data.symbol}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-3 text-slate-200">
          <button 
            onClick={triggerAnalysis} 
            disabled={loadingAnalysis}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            {loadingAnalysis ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Sparkles size={18} />}
            <span className="hidden md:inline">Analyze</span>
          </button>
          <button 
            onClick={handleDelete}
            disabled={!state.selectedAtomId}
            className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg disabled:opacity-30 transition-colors"
            title="Delete Selected"
          >
            <Trash2 size={20} />
          </button>
          <button 
            onClick={handleClear}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            title="Clear All"
          >
            <RefreshCcw size={20} />
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        className="flex-grow relative bg-slate-900 overflow-hidden cursor-crosshair group"
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{backgroundImage: 'radial-gradient(circle, #64748b 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
        </div>

        {/* SVG Layer for Bonds */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          {renderBonds()}
        </svg>

        {/* Atoms Layer */}
        {state.atoms.map(atom => (
          <AtomComponent
            key={atom.id}
            data={ELEMENTS[atom.elementSymbol]}
            instance={atom}
            onMouseDown={handleMouseDown}
            isSelected={state.selectedAtomId === atom.id}
          />
        ))}

        {/* Empty State Hint */}
        {state.atoms.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-slate-500 flex flex-col items-center">
              <Beaker size={48} className="mb-4 opacity-50" />
              <p className="text-xl font-light">Drag elements from the top bar to start building.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
