import type React from "react"
import { ArrowUpRight } from "lucide-react"

const LogisticsPanel: React.FC = () => {
  return (
    <div className="h-full bg-white/40 backdrop-blur-md rounded-xl p-3 sm:p-4">
      <div className="flex flex-col h-full">
        {/* Header avec titre et bouton liste */}
        <div className="flex justify-between items-start mb-3">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-white leading-tight flex-1">
            Logistique
            <br className="hidden sm:block" />
            <span className="sm:block">Hôtel</span>
          </h2>

          <div className="flex flex-col items-center ml-2">
            <button className="p-1.5 sm:p-2 rounded-xl bg-cyan-400 text-white hover:bg-cyan-500 transition-colors">
              <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <span className="text-xs text-black mt-1">Liste</span>
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-auto mb-3 sm:mb-4">
          <button className="flex-1 py-2 px-3 sm:px-4 rounded-xl bg-white/10 border-2 border-green-500 text-black text-xs sm:text-sm font-medium hover:bg-white/20 transition-colors">
            Entrée
          </button>
          <button className="flex-1 py-2 px-3 sm:px-4 rounded-xl bg-white/10 border-2 border-red-500 text-black text-xs sm:text-sm font-medium hover:bg-white/20 transition-colors">
            Sortie
          </button>
        </div>
      </div>
    </div>
  )
}

export default LogisticsPanel
