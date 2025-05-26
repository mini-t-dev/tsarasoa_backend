import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const LogisticsPanel: React.FC = () => {
  return (
    <div className="h-full bg-white/40 backdrop-blur-md rounded-2xl p-4">
      <div className="flex flex-col h-full">
        <h2 className="text-5xl font-extrabold text-white text-center mt-4">Logisitique Hôtel</h2>
        <div className="flex justify-end items-center">
          <div className="flex flex-col items-center">
            <button className="p-2 rounded-2xl bg-cyan-400 text-white hover:bg-cyan-500 transition-colors">
              <ArrowUpRight className="w-8 h-8" />
            </button>
            <span className="text-xs text-black mt-1">Liste</span>
          </div>
        </div>
        
        <div className="flex gap-4 mt-auto justify-center mb-32">
          <button className="w-48 py-2 px-4 rounded-xl bg-white/10 border-2 border-green-500 text-black text-sm font-medium hover:bg-white/20 transition-colors">
            Entrée
          </button>
          <button className="w-48 py-2 px-4 rounded-xl bg-white/10 border-2 border-red-500 text-black text-sm font-medium hover:bg-white/20 transition-colors">
            Sortie
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogisticsPanel;