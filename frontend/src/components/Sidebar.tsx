// import React from 'react';
// import { User, Home, Utensils, HardHat, Users, BarChart2, Settings } from 'lucide-react';

// const NavItem: React.FC<{ icon: React.ReactNode, label: string, isActive?: boolean }> = ({ 
//   icon, 
//   label,
//   isActive = false
// }) => {
//   return (
//     <div className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
//       isActive 
//         ? 'bg-white/20 backdrop-blur-md' 
//         : 'hover:bg-white/10'
//     }`}>
//       <div className="w-6 h-6 opacity-80">
//         {icon}
//       </div>
//       <span className="font-medium">{label}</span>
//     </div>
//   );
// };

// const Sidebar: React.FC = () => {
//   return (
//     <div className="w-full md:w-72 p-4 backdrop-blur-md bg-white/10 border-r border-white/10">
//       <div className="flex flex-col h-full">
//         {/* Profile Section */}
//         <div className="flex flex-col items-center text-center p-4 mb-6">
//           <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mb-3">
//             <User size={40} className="opacity-70" />
//           </div>
//           <h3 className="text-lg font-semibold">Salut Michel,</h3>
//           <p className="text-sm opacity-70">Clique ici pour configurer ton Profil</p>
//         </div>
        
//         {/* Navigation */}
//         <div className="space-y-1">
//           <NavItem icon={<Home />} label="Reception" isActive />
//           <NavItem icon={<Utensils />} label="Cuisine" />
//           <NavItem icon={<HardHat />} label="Chantier" />
//           <NavItem icon={<Users />} label="Gestion RH" />
//           <NavItem icon={<BarChart2 />} label="Comptabilité" />
//           <NavItem icon={<Settings />} label="Paramètre" />
//         </div>
        
//         {/* Footer */}
//         <div className="mt-auto pt-6 text-center">
//           <div className="w-12 h-12 mx-auto bg-white/20 rounded-full backdrop-blur-md flex items-center justify-center mb-2">
//             <div className="w-8 h-8 rounded-full bg-white/30"></div>
//           </div>
//           <p className="text-xs opacity-70">A propos de Polymorph</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Sidebar;