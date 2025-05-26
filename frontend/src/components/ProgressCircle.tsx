import React from 'react';
import { PieChart, Pie, Cell } from 'recharts';

interface ProgressCircleProps {
  value: number;
  color: string;
  label: string;
}

const ProgressCircle: React.FC<ProgressCircleProps> = ({ value, color, label }) => {
  const data = [
    { value },
    { value: 100 - value }
  ];
  const COLORS = [color, '#e6e6e6'];

  return (
    <div style={{ position: 'relative', width: 100, height: 100, margin: '0 10px' }}>
      {/* Cercle blanc en fond */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 110,
          height: 110,
          background: '#fff',
          borderRadius: '50%',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          zIndex: 1
        }}
      />
      {/* Graphique annulaire et contenu */}
      <div style={{ position: 'relative', zIndex: 2, width: 110, height: 110 }}>
        <PieChart width={110} height={110} style={{ position: 'absolute', top: 0, left: 0 }}>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={55}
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
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: 22,
            fontWeight: 'bold',
            color: '#111',
            zIndex: 3
          }}
        >
          {value}%
        </div>
      </div>
      {/* Label */}
      <div style={{ marginTop: 8, fontSize: 15, color: '#111', textAlign: 'center', position: 'relative', zIndex: 3 }}>
        {label}
      </div>
    </div>
  );
};

export default ProgressCircle; 