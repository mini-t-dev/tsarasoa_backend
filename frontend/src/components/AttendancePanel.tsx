import React, { useState } from 'react';
import { Search } from 'lucide-react';

interface Employee {
  id: number;
  selected: boolean;
  avatar: string;
  name: string;
  matricule: string;
  department: string;
  status: string;
  entryTime: string;
  exitTime: string;
}

const employees: Employee[] = [
  {
    id: 1,
    selected: true,
    avatar: '/avatars/1.jpg',
    name: 'Solofo Ben',
    matricule: '4478532',
    department: 'Chantier',
    status: 'Opérationnel',
    entryTime: '07H 30',
    exitTime: '17H 30'
  },
  {
    id: 2,
    selected: false,
    avatar: '/avatars/2.jpg',
    name: 'Jeanne Marie',
    matricule: '8759587',
    department: 'Cuisine',
    status: 'Congé',
    entryTime: '06H 00',
    exitTime: '22H 00'
  },
  {
    id: 3,
    selected: true,
    avatar: '/avatars/3.jpg',
    name: 'Koto Solange',
    matricule: '589675',
    department: 'Reception',
    status: 'Opérationnel',
    entryTime: '06H 00',
    exitTime: '23H 00'
  },
  {
    id: 4,
    selected: false,
    avatar: '/avatars/4.jpg',
    name: 'Jean Rabri',
    matricule: '487789',
    department: 'Guide',
    status: 'Stage',
    entryTime: '07H 30',
    exitTime: '17H 30'
  },
  {
    id: 5,
    selected: false,
    avatar: '/avatars/5.jpg',
    name: 'Soafara Tina',
    matricule: '3369856',
    department: 'Cuisine',
    status: 'Malade',
    entryTime: '06H 00',
    exitTime: '22H 00'
  }
];

const AttendancePanel: React.FC = () => {
  const [employeeList, setEmployeeList] = useState<Employee[]>(employees);

  const toggleSelection = (id: number) => {
    setEmployeeList(employeeList.map(emp => 
      emp.id === id ? { ...emp, selected: !emp.selected } : emp
    ));
  };

  return (
    <div className="">
      <div className="flex justify-between items-center mt-5 mb-5">
        <h1 className="text-4xl font-semibold ml-10">Pointage</h1>
        
        <div className="relative">
          <button className="px-4 py-1.5 rounded-full bg-cyan-400 text-white text-sm font-medium transition-transform hover:scale-[1.02] hover:bg-cyan-500 flex items-center mr-10">
            <Search className="w-4 h-4 mr-1" />
            Recherche
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto max-h-[calc(100%-3rem)]">
        <table className="w-full">
          <thead>
            <tr className="text-sm opacity-80">
              <th className="px-2 py-2 text-left"></th>
              <th className="px-2 py-2 text-left">AGENTS</th>
              <th className="px-2 py-2 text-left">MATRICULE</th>
              <th className="px-2 py-2 text-left">DEPARTMENT</th>
              <th className="px-2 py-2 text-left">STATUT</th>
              <th className="px-2 py-2 text-left">ENTRÉE</th>
              <th className="px-2 py-2 text-left">SORTIE</th>
            </tr>
          </thead>
          <tbody>
            {employeeList.map((employee) => (
              <tr key={employee.id} className="text-sm text-black hover:bg-white/5 transition-colors">
                <td className="px-2 py-2">
                  <button 
                    onClick={() => toggleSelection(employee.id)}
                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors cursor-pointer"
                    style={{
                      borderColor: employee.selected ? '#22d3ee' : 'rgba(255, 255, 255, 0.4)',
                      background: employee.selected ? '#22d3ee' : 'transparent'
                    }}
                  >
                    {employee.selected && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </button>
                </td>
                <td className="px-2 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-white/20 overflow-hidden flex items-center justify-center text-xs font-bold">
                      {employee.name.charAt(0)}
                    </div>
                    <span>{employee.name}</span>
                  </div>
                </td>
                <td className="px-2 py-2">{employee.matricule}</td>
                <td className="px-2 py-2">{employee.department}</td>
                <td className="px-2 py-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    employee.status === 'Opérationnel' 
                      ? 'bg-green-400/20 text-green-400' 
                      : employee.status === 'Congé'
                      ? 'bg-blue-400/20 text-blue-400'
                      : employee.status === 'Stage'
                      ? 'bg-yellow-400/20 text-yellow-400'
                      : 'bg-red-400/20 text-red-400'
                  }`}>
                    {employee.status}
                  </span>
                </td>
                <td className="px-2 py-2">{employee.entryTime}</td>
                <td className="px-2 py-2">{employee.exitTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendancePanel;