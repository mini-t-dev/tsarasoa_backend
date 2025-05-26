import React from 'react';
import { MoreVertical } from 'lucide-react';

const CashRegisterPanel: React.FC = () => {
  return (
    <div className="h-full bg-white/90 backdrop-blur-md rounded-2xl p-4">
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-black">Caisse</h2>
          <button className="p-1 text-black">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-16 h-16">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  className="text-white/20"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray="175.93"
                  strokeDashoffset="65.09"
                  className="text-cyan-400"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-black">63%</span>
      </div>
        </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-black">4.312 Ar</span>
              <button className="px-4 py-1 rounded-full bg-white/20 text-black text-sm">
              Motif
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CashRegisterPanel;