import React from 'react';
import { Bot, Info } from 'lucide-react';

interface InfoPanelProps {
  content: string;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ content }) => {
  return (
    <div className="h-full flex flex-col bg-slate-800 border-l border-slate-700 shadow-xl w-full md:w-80 lg:w-96 transition-all">
      <div className="p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur-md sticky top-0 z-10">
        <h2 className="text-lg font-bold text-indigo-400 flex items-center gap-2">
          <Bot size={24} />
          Lab Assistant
        </h2>
        <p className="text-xs text-slate-400 mt-1">Powered by Gemini AI</p>
      </div>
      
      <div className="flex-grow p-4 overflow-y-auto custom-scrollbar">
        {content ? (
          <div className="prose prose-invert prose-sm leading-relaxed">
            {content.split('\n').map((line, i) => (
               <p key={i} className={`mb-3 ${line.startsWith('-') ? 'pl-4' : ''}`}>{line}</p>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
             <Info size={32} />
             <p className="text-center text-sm px-4">Build a molecule and click "Analyze" to learn about it!</p>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-900/50 text-xs text-slate-500 border-t border-slate-700">
        <p>Tip: Try combining Na + Cl, or 2 H + 1 O.</p>
      </div>
    </div>
  );
};
