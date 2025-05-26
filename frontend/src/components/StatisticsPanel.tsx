import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import ProgressCircle from './ProgressCircle';

const StatisticsPanel: React.FC = () => {
  return (
    <div className=" flex flex-row items-center justify-between w-full h-full p-20">
      {/* Bloc titre */}
      <div className="flex-1 min-w-[220px]">
        <h2 className="text-5xl font-extrabold text-white leading-tight">
          Quelques<br />Statistiques ...
        </h2>
      </div>

      {/* Bloc stats flèches */}
      <div className="flex flex-col gap-6 items-center mx-8 self-center justify-center mr-20">
        <div className="flex items-center gap-3 rounded-xl px-4 py-2 min-w-[90px]">
          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-white">
            <ArrowUp className="w-10 h-10 text-cyan-400" />
          </span>
          <div>
            <div className="text-xl font-bold text-black">$01</div>
            <div className="text-xl opacity-70 text-black">4700Ar</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl px-4 py-2 min-w-[90px]">
          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-white">
            <ArrowDown className="w-10 h-10 text-rose-400" />
          </span>
          <div>
            <div className="text-xl font-bold text-black">€01</div>
            <div className="text-xl opacity-70 text-black">5070Ar</div>
          </div>
        </div>
      </div>

      {/* Bloc graphiques */}
      <div className="flex flex-row gap-8 items-center">
        <div className="flex flex-col items-center">
          <ProgressCircle value={65} color="#00ff99" label="Stock Cuisine" />
        </div>
        <div className="flex flex-col items-center">
          <ProgressCircle value={85} color="#ff00ff" label="Présence" />
        </div>
      </div>
    </div>
  );
};

export default StatisticsPanel;