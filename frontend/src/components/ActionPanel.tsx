import React from 'react';
import { Mail, Calculator, LogOut } from 'lucide-react';

const ActionPanel: React.FC = () => {
  return (
    <div className="rounded-2xl backdrop-blur-md bg-white/10 p-4 h-full">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col items-center justify-center p-3 rounded-xl backdrop-blur-sm bg-white/10 transition-transform hover:scale-[1.02] cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-2">
            <Mail className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-sm font-medium">Demande</span>
        </div>
        
        <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-cyan-500 text-white transition-transform hover:scale-[1.02] cursor-pointer">
          <span className="text-sm font-medium">Hébergement</span>
        </div>
        
        <div className="flex flex-col items-center justify-center p-3 rounded-xl backdrop-blur-sm bg-white/10 transition-transform hover:scale-[1.02] cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-2">
            <Mail className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-sm font-medium">Facturation</span>
        </div>
        
        <div className="flex flex-col items-center justify-center p-3 rounded-xl backdrop-blur-sm bg-white/10 transition-transform hover:scale-[1.02] cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-2">
            <Calculator className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-sm font-medium">Calculatrice</span>
        </div>
        
        <div className="col-span-2 flex flex-col items-center justify-center p-3 rounded-xl backdrop-blur-sm bg-white/10 transition-transform hover:scale-[1.02] cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-2">
            <LogOut className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-sm font-medium">Déconnexion</span>
        </div>
      </div>
    </div>
  );
};

export default ActionPanel;