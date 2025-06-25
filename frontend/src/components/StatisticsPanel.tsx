import type React from "react"
import { ArrowUp, ArrowDown } from "lucide-react"
import ProgressCircle from "./progress-circle"

const StatisticsPanel: React.FC = () => {
  return (
    <div className="flex flex-col lg:flex-row items-center justify-between w-full h-full p-2 sm:p-3 lg:p-4 xl:p-6 gap-3 lg:gap-4">
      {/* Bloc titre */}
      <div className="flex-1 min-w-[160px] text-center lg:text-left">
        <h2 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-extrabold text-white leading-tight">
          Quelques
          <br />
          Statistiques ...
        </h2>
      </div>

      {/* Bloc stats flèches */}
      <div className="flex flex-row sm:flex-col gap-2 lg:gap-3 items-center mx-0 lg:mx-4 self-center justify-center">
        <div className="flex items-center gap-2 rounded-xl px-2 lg:px-3 py-1.5 min-w-[80px]">
          <span className="flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-white">
            <ArrowUp className="w-4 h-4 lg:w-5 lg:h-5 text-cyan-400" />
          </span>
          <div>
            <div className="text-sm lg:text-base font-bold text-black">$01</div>
            <div className="text-xs lg:text-sm opacity-70 text-black">4700Ar</div>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl px-2 lg:px-3 py-1.5 min-w-[80px]">
          <span className="flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-white">
            <ArrowDown className="w-4 h-4 lg:w-5 lg:h-5 text-rose-400" />
          </span>
          <div>
            <div className="text-sm lg:text-base font-bold text-black">€01</div>
            <div className="text-xs lg:text-sm opacity-70 text-black">5070Ar</div>
          </div>
        </div>
      </div>

      {/* Bloc graphiques */}
      <div className="flex flex-row gap-3 lg:gap-4 items-center">
        <div className="flex flex-col items-center">
          <ProgressCircle value={65} color="#00ff99" label="Stock Cuisine" />
        </div>
        <div className="flex flex-col items-center">
          <ProgressCircle value={85} color="#ff00ff" label="Présence" />
        </div>
      </div>
    </div>
  )
}

export default StatisticsPanel
