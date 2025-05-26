import React from 'react';
import { Home, Utensils, HardHat, Users, BarChart2, Settings } from 'lucide-react';
import AttendancePanel from './AttendancePanel';
import CalendarPanel from './CalendarPanel';
import LogisticsPanel from './LogisticsPanel';
import CashRegisterPanel from './CashRegisterPanel';
import backgroundImage from '../assets/bg.png';
import Profil from '../assets/Profil.png';

const NavItem: React.FC<{ icon: React.ReactNode, label: string, isActive?: boolean }> = ({ 
  icon, 
  label,
  isActive = false
}) => {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg transition-all relative ${
      isActive 
        ? 'before:content-[""] before:absolute before:-left-2 before:top-1/2 before:-translate-y-1/2 before:w-1 before:h-8 before:bg-white/90 before:rounded-r-full' 
        : 'hover:bg-white/10'
    }`}>
      <div className="w-6 h-6 opacity-80">
        {icon}
      </div>
      <span className="font-medium">{label}</span>
    </div>
  );
};

const Dashboard: React.FC = () => {
  return (
    <div 
      className="min-h-screen w-screen bg-cover bg-center bg-fixed"
      style={{ 
        backgroundImage: `url(${backgroundImage})`,
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="flex justify-center items-center min-h-screen p-6">
        <div className="w-full h-full max-h-[calc(90vh-2rem)] max-w-[calc(90vw-2rem)] rounded-[3rem] overflow-hidden backdrop-blur-xl bg-white/20 border-4 border-white/50 flex flex-col md:flex-row">
          {/* Sidebar */}
          <div className="w-full md:w-80 backdrop-blur-md bg-white/10 rounded-[3rem] p-4 border-r-4 border-white/50">
            <div className="h-full flex flex-col justify-between items-center gap-4 p-8">
              <div className="flex items-center flex-col h-full mt-10">
                {/* Profile Section */}
                <div className="flex flex-col items-center text-center p-4 mb-8">
                    <img src={Profil} alt="Profil" className="w-24 h-24 mb-8 rounded-full" />
                  <h3 className="text-xl font-semibold">Salut Michel,</h3>
                  <p className="text-sm opacity-70 cursor-pointer">Clique ici pour configurer ton Profil</p>
                </div>
                
                {/* Navigation */}
                <div className="text-lg space-y-4 cursor-pointer">
                  <NavItem icon={<Home />} label="Reception" isActive />
                  <NavItem icon={<Utensils />} label="Cuisine" />
                  <NavItem icon={<HardHat />} label="Chantier" />
                  <NavItem icon={<Users />} label="Gestion RH" />
                  <NavItem icon={<BarChart2 />} label="Comptabilité" />
                  <NavItem icon={<Settings />} label="Paramètre" />
                </div>
                
                {/* Footer */}
                <div className="mt-auto pt-6 text-center">
                  <div className="w-12 h-12 mx-auto bg-white/20 rounded-full backdrop-blur-md flex items-center justify-center mb-2">
                    <div className="w-8 h-8 rounded-full bg-white/30"></div>
                  </div>
                  <p className="text-xs opacity-70">A propos de Polymorph</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="flex-1 p-4 md:p-10 overflow-auto">
            <div className="grid grid-cols-7 grid-rows-8 gap-4 h-[900px]">
              {/* Zone 1: Top Left Large Panel */}
              <div className="col-span-5 row-span-2 rounded-2xl bg-white/20 backdrop-blur-md p-4">
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-white/50">Zone 1</span>
                </div>
              </div>

              {/* Zone 2: Middle Left Panel */}
              <div className="col-span-3 row-span-2 col-start-1 row-start-3">
                <LogisticsPanel />
              </div>

              {/* Zone 3: Middle Right Panel */}
              <div className="col-span-2 row-span-2 col-start-4 row-start-3">
                <CashRegisterPanel />
              </div>

              {/* Zone 4: Bottom Left Large Panel - AttendancePanel */}
              <div className="col-span-5 row-span-4 col-start-1 row-start-5 rounded-2xl bg-[#8ACBC7]/50 backdrop-blur-md p-4">
                <AttendancePanel />
              </div>

              {/* Zone 5: Top Right Panel */}
              <div className="col-span-2 col-start-6 row-start-1 rounded-2xl bg-white/20 backdrop-blur-md p-4">
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-white/50">Zone 5</span>
                  </div>
                  </div>

              {/* Zone 6: Second Top Right Panel */}
              <div className="col-span-2 col-start-6 row-start-2 rounded-2xl bg-white/20 backdrop-blur-md p-4">
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-white/50">Zone 6</span>
                </div>
              </div>

              {/* Zone 7: Right Tall Panel - CalendarPanel */}
              <div className="col-span-2 row-span-6 col-start-6 row-start-3 rounded-2xl bg-white/70 backdrop-blur-md p-4">
                <CalendarPanel />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;