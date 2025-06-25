import type React from "react"
import { PieChart, Pie, Cell } from "recharts"

interface ProgressCircleProps {
  value: number
  color: string
  label: string
}

const ProgressCircle: React.FC<ProgressCircleProps> = ({ value, color, label }) => {
  const data = [{ value }, { value: 100 - value }]
  const COLORS = [color, "#e6e6e6"]

  // Tailles plus petites et adaptées
  const size = {
    width: 70,
    height: 70,
    innerRadius: 25,
    outerRadius: 35,
  }

  return (
    <div className="relative flex flex-col items-center">
      {/* Cercle blanc en fond */}
      <div
        className="absolute top-0 left-0 bg-white rounded-full shadow-sm z-10"
        style={{
          width: size.width,
          height: size.height,
        }}
      />
      {/* Graphique annulaire et contenu */}
      <div className="relative z-20" style={{ width: size.width, height: size.height }}>
        <PieChart width={size.width} height={size.height} className="absolute top-0 left-0">
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={size.innerRadius}
            outerRadius={size.outerRadius}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            stroke="none"
            strokeLinecap="round"
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx]} />
            ))}
          </Pie>
        </PieChart>
        {/* Pourcentage centré */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-gray-900 z-30">
          {value}%
        </div>
      </div>
      {/* Label */}
      <div className="mt-1 text-xs text-gray-900 text-center relative z-30 max-w-[80px] leading-tight">{label}</div>
    </div>
  )
}

export default ProgressCircle
