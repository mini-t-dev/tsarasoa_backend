import React from 'react';
import { Home, Utensils, HardHat, Users, BarChart2, Settings } from 'lucide-react';
import AttendancePanel from './AttendancePanel';
import CalendarPanel from './CalendarPanel';
import LogisticsPanel from './LogisticsPanel';
import CashRegisterPanel from './CashRegisterPanel';
import StatisticsPanel from './StatisticsPanel';
import { icon } from '../utils/icon';
import { img } from '../utils/img';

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
      className="min-h-screen w-full bg-cover bg-center bg-fixed"
      style={{ 
        backgroundImage: `url(${img.imgbackgroundImage})`,
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="flex justify-center items-center min-h-screen p-[2%]">
        <div className="w-[96%] h-[96%] max-h-[90vh] rounded-[3rem] overflow-hidden backdrop-blur-xl bg-white/20 border-2 border-white/50 flex flex-col md:flex-row">
          {/* Sidebar */}
          
          <div
            className={`
            "-translate-x-full lg:translate-x-0"
            fixed lg:relative top-0 left-0 w-64 lg:w-[18%] h-full lg:h-auto
            backdrop-blur-md bg-white/10 rounded-none lg:rounded-xl 
            p-3 border-r-2 border-white/50
            transition-transform duration-300 ease-in-out z-40
          `}
          >
            <div className="h-full flex flex-col justify-between items-center gap-3 pt-16 lg:pt-2">
              <div className="flex items-center flex-col h-full w-full">
                {/* Profile Section - Réduite */}
                <div className="flex flex-col items-center text-center p-2 mb-4">
                  <img src={icon.Profil} alt="Profil" className="w-[30%] aspect-square mb-[8%] rounded-full" />
                  
                  <h3 className="text-base font-semibold">Salut Michel,</h3>
                  <p className="text-xs opacity-70 cursor-pointer">Configurer profil</p>
                </div>

                {/* Navigation - Compacte */}
                <div className="text-sm space-y-2 cursor-pointer w-full">
                  <NavItem icon={<Home />} label="Reception" isActive />
                  <NavItem icon={<Utensils />} label="Cuisine" />
                  <NavItem icon={<HardHat />} label="Chantier" />
                  <NavItem icon={<Users />} label="Gestion RH" />
                  <NavItem icon={<BarChart2 />} label="Comptabilité" />
                  <NavItem icon={<Settings />} label="Paramètre" />
                </div>

                {/* Footer - Minimaliste */}
                <div className="mt-auto pt-3 text-center w-full">
                  <div className="w-8 h-8 mx-auto bg-white/20 rounded-full backdrop-blur-md flex items-center justify-center mb-1">
                    <div className="w-5 h-5 rounded-full bg-white/30"></div>
                  </div>
                  <p className="text-xs opacity-70">Polymorph</p>
                </div>
              </div>
            </div>
          </div>

          
          {/* Main Content */}
          <div className="flex-1 p-[2%] overflow-auto">
            <div className="grid grid-cols-7 grid-rows-8 gap-[2%] h-full">
              {/* Zone 1: Top Left Large Panel */}
              <div className="col-span-5 row-span-2 rounded-xl bg-white/20 backdrop-blur-md">
                <StatisticsPanel />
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
              <div className="col-span-5 row-span-4 col-start-1 row-start-5 rounded-xl bg-[#8ACBC7]/50 backdrop-blur-md">
                <AttendancePanel />
              </div>

              {/* Zone 5: Top Right Panel */}
              <div className="col-span-2 col-start-6 row-start-1 rounded-xl bg-white/20 backdrop-blur-md">
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-white/50">Zone 5</span>
                </div>
              </div>

              {/* Zone 6: Second Top Right Panel */}
              <div className="col-span-2 col-start-6 row-start-2 rounded-xl bg-white/20 backdrop-blur-md">
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-white/50">Zone 6</span>
                </div>
              </div>

              {/* Zone 7: Right Tall Panel - CalendarPanel */}
              <div className="col-span-2 row-span-6 col-start-6 row-start-3 rounded-xl bg-white/70 backdrop-blur-md">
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

