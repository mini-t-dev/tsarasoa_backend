"use client"

import type React from "react"
import { useState } from "react"
import { Search } from "lucide-react"

interface Employee {
  id: number
  selected: boolean
  avatar: string
  name: string
  matricule: string
  department: string
  status: string
  entryTime: string
  exitTime: string
}

const employees: Employee[] = [
  {
    id: 1,
    selected: true,
    avatar: "/avatars/1.jpg",
    name: "Solofo Ben",
    matricule: "4478532",
    department: "Chantier",
    status: "Opérationnel",
    entryTime: "07H30",
    exitTime: "17H30",
  },
  {
    id: 2,
    selected: false,
    avatar: "/avatars/2.jpg",
    name: "Jeanne Marie",
    matricule: "8759587",
    department: "Cuisine",
    status: "Congé",
    entryTime: "06H00",
    exitTime: "22H00",
  },
  {
    id: 3,
    selected: true,
    avatar: "/avatars/3.jpg",
    name: "Koto Solange",
    matricule: "589675",
    department: "Reception",
    status: "Opérationnel",
    entryTime: "06H00",
    exitTime: "23H00",
  },
  {
    id: 4,
    selected: false,
    avatar: "/avatars/4.jpg",
    name: "Jean Rabri",
    matricule: "487789",
    department: "Guide",
    status: "Stage",
    entryTime: "07H30",
    exitTime: "17H30",
  },
  {
    id: 5,
    selected: false,
    avatar: "/avatars/5.jpg",
    name: "Soafara Tina",
    matricule: "3369856",
    department: "Cuisine",
    status: "Malade",
    entryTime: "06H00",
    exitTime: "22H00",
  },
]

const AttendancePanel: React.FC = () => {
  const [employeeList, setEmployeeList] = useState<Employee[]>(employees)

  const toggleSelection = (id: number) => {
    setEmployeeList(employeeList.map((emp) => (emp.id === id ? { ...emp, selected: !emp.selected } : emp)))
  }

  return (
    <div className="h-full p-3 flex flex-col">
      <div className="flex justify-between items-center mb-3 flex-shrink-0">
        <h1 className="text-lg sm:text-xl font-semibold text-white">Pointage</h1>

        <div className="relative">
          <button className="px-3 py-1 rounded-full bg-cyan-400 text-white text-xs font-medium transition-transform hover:scale-[1.02] hover:bg-cyan-500 flex items-center">
            <Search className="w-3 h-3 mr-1" />
            Recherche
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto min-h-0">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white/10 backdrop-blur-sm">
              <tr className="text-xs opacity-80 text-white">
                <th className="px-1 py-1.5 text-left w-8"></th>
                <th className="px-1 py-1.5 text-left">AGENTS</th>
                <th className="px-1 py-1.5 text-left hidden sm:table-cell">MATRICULE</th>
                <th className="px-1 py-1.5 text-left">DEPT</th>
                <th className="px-1 py-1.5 text-left">STATUT</th>
                <th className="px-1 py-1.5 text-left">IN</th>
                <th className="px-1 py-1.5 text-left">OUT</th>
              </tr>
            </thead>
            <tbody>
              {employeeList.map((employee) => (
                <tr key={employee.id} className="text-xs text-white hover:bg-white/5 transition-colors">
                  <td className="px-1 py-1.5">
                    <button
                      onClick={() => toggleSelection(employee.id)}
                      className="w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors cursor-pointer"
                      style={{
                        borderColor: employee.selected ? "#22d3ee" : "rgba(255, 255, 255, 0.4)",
                        background: employee.selected ? "#22d3ee" : "transparent",
                      }}
                    >
                      {employee.selected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </button>
                  </td>
                  <td className="px-1 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-full bg-white/20 overflow-hidden flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {employee.name.charAt(0)}
                      </div>
                      <span className="truncate max-w-[80px] sm:max-w-none">{employee.name}</span>
                    </div>
                  </td>
                  <td className="px-1 py-1.5 hidden sm:table-cell">{employee.matricule}</td>
                  <td className="px-1 py-1.5">
                    <span className="truncate block max-w-[60px]">{employee.department}</span>
                  </td>
                  <td className="px-1 py-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-xs ${
                        employee.status === "Opérationnel"
                          ? "bg-green-400/20 text-green-400"
                          : employee.status === "Congé"
                            ? "bg-blue-400/20 text-blue-400"
                            : employee.status === "Stage"
                              ? "bg-yellow-400/20 text-yellow-400"
                              : "bg-red-400/20 text-red-400"
                      }`}
                    >
                      {employee.status}
                    </span>
                  </td>
                  <td className="px-1 py-1.5 text-xs">{employee.entryTime}</td>
                  <td className="px-1 py-1.5 text-xs">{employee.exitTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AttendancePanel
