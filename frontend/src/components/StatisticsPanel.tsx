import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import CircularProgress from './CircularProgress';

const StatisticsPanel: React.FC = () => {
  return (
    <div className="rounded-2xl backdrop-blur-md bg-white/40 p-4 h-[calc(100%-1rem)]">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-2">
        <h2 className="text-xl font-semibold text-white">Quelques Statistiques ...</h2>
        
        <div className="flex flex-col sm:flex-row gap-2 mt-2 md:mt-0">
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-xl px-3 py-1.5">
            <ArrowUp className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="text-sm font-medium">$01</div>
              <div className="text-xs opacity-70">4700Ar</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-xl px-3 py-1.5">
            <ArrowDown className="w-4 h-4 text-rose-400" />
            <div>
              <div className="text-sm font-medium">€01</div>
              <div className="text-xs opacity-70">5070Ar</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-wrap justify-center items-center gap-8 mt-4">
        <div className="text-center">
          <CircularProgress 
            percentage={65} 
            size={100} 
            strokeWidth={8} 
            color="text-emerald-400"
            label=""
          />
          <div className="mt-2 text-sm font-medium">Stock Cuisine</div>
        </div>
        
        <div className="text-center">
          <CircularProgress 
            percentage={85} 
            size={100} 
            strokeWidth={8} 
            color="text-purple-500"
            label=""
          />
          <div className="mt-2 text-sm font-medium">Présence</div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsPanel;