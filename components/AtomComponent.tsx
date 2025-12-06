import React from 'react';
import { ElementData, AtomInstance } from '../types';

interface AtomProps {
  data: ElementData;
  instance: AtomInstance;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  isSelected: boolean;
}

export const AtomComponent: React.FC<AtomProps> = ({ data, instance, onMouseDown, isSelected }) => {
  const electronPositions = [];
  const radius = data.radius;
  const numElectrons = data.valenceElectrons;

  // Calculate electron dot positions
  for (let i = 0; i < numElectrons; i++) {
    const angle = (i * 360) / 8; // Distribute over 8 slots (octet)
    // Convert to radians, subtract 90deg to start at top
    const rad = ((angle - 90) * Math.PI) / 180; 
    const x = Math.cos(rad) * (radius + 8);
    const y = Math.sin(rad) * (radius + 8);
    electronPositions.push({ x, y });
  }

  return (
    <div
      className={`absolute cursor-grab active:cursor-grabbing select-none transition-transform duration-75 ${isSelected ? 'z-50 scale-110' : 'z-10'}`}
      style={{
        left: instance.x,
        top: instance.y,
        width: radius * 2,
        height: radius * 2,
        transform: 'translate(-50%, -50%)', // Center the coordinate
      }}
      onMouseDown={(e) => onMouseDown(e, instance.id)}
    >
      {/* Halo for selection */}
      {isSelected && (
        <div className="absolute inset-0 -m-2 rounded-full border-2 border-yellow-400 animate-pulse opacity-75" />
      )}

      {/* Main Atom Circle */}
      <div className={`w-full h-full rounded-full shadow-lg flex items-center justify-center font-bold text-lg border-2 border-white/20 ${data.color} ${data.textColor}`}>
        {data.symbol}
      </div>

      {/* Electrons */}
      {electronPositions.map((pos, idx) => (
        <div
          key={idx}
          className="absolute w-3 h-3 bg-yellow-300 rounded-full shadow-md border border-yellow-600"
          style={{
            left: '50%',
            top: '50%',
            transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
          }}
        />
      ))}
      
      {/* Debug ID (optional, hidden for production aesthetics) */}
      {/* <div className="absolute top-full left-1/2 -translate-x-1/2 text-[10px] text-white/50">{instance.id.slice(0,3)}</div> */}
    </div>
  );
};
