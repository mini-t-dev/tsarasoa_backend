import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CalendarPanel: React.FC = () => {
  const days = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];
  
  const [currentDate, setCurrentDate] = useState(new Date());

  // Events data
  const events = [
    { id: "01", title: 'Assemblée Générale', datetime: 'Jeudi 05 juin à 08h', color: 'bg-purple-500' },
    { id: "02", title: 'Inventaire', datetime: 'vendredi 06 juin à 10h', color: 'bg-orange-500' }
  ];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  return (
    <div className="">
      {/* Date à Retenir Button */}
      <div className="flex justify-center w-full mt-8">
        <button className="py-2 px-4 rounded-full bg-pink-500 text-white font-medium text-center transition-transform hover:scale-[1.02] mb-4">
          Date à Retenir
        </button>
      </div>

      {/* Events List */}
      <div className="space-y-3 mb-6">
        {events.map((event) => (
          <div key={event.id} className="flex items-center gap-3 p-3 rounded-xl">
            <div className={`w-10 h-10 rounded-full ${event.color} flex items-center justify-center text-white text-sm font-bold`}>
              {event.id}
            </div>
            <div className="flex-1">
              <div className="font-medium text-black">{event.title}</div>
              <div className="text-xs text-black opacity-80">{event.datetime}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Calendar Header */}
      <div className="mt-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-extrabold text-black">
            {monthNames[currentDate.getMonth()]}, {currentDate.getFullYear()}
          </h2>
          <div className="flex gap-2">
            <button onClick={handlePrevMonth} className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center transition-colors hover:bg-white/30">
              <ChevronLeft className="w-4 h-4 text-black" />
            </button>
            <button onClick={handleNextMonth} className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center transition-colors hover:bg-white/30">
              <ChevronRight className="w-4 h-4 text-black" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Days header */}
        {days.map((day, index) => (
          <div key={index} className="text-center text-xs font-extrabold py-1 mb-4 text-black">
            {day}
          </div>
        ))}

        {/* Calendar dates */}
        {(() => {
          const daysInMonth = getDaysInMonth(currentDate);
          const firstDay = getFirstDayOfMonth(currentDate);
          const totalDays = Math.ceil((daysInMonth + firstDay) / 7) * 7;
          const today = new Date();
          
          return Array.from({ length: totalDays }, (_, i) => {
            const dayNumber = i - (firstDay - 1);
            const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
            const isToday = 
              isCurrentMonth && 
              today.getDate() === dayNumber && 
              today.getMonth() === currentDate.getMonth() && 
              today.getFullYear() === currentDate.getFullYear();
            
            const hasEvent = events.some(event => {
              const eventDate = parseInt(event.datetime.split(' ')[1]);
              return eventDate === dayNumber;
            });

            return (
              <div 
                key={i}
                className={`h-10 flex flex-col items-center justify-center text-sm
                  ${!isCurrentMonth ? 'text-black opacity-40' : 'text-black font-extrabold'}
                  ${hasEvent ? 'text-cyan-400' : ''}
                  ${isToday ? 'bg-cyan-400 text-white rounded-full' : ''}
                  transition-transform hover:scale-110 cursor-pointer
                `}
              >
                <span className="text-base">{isCurrentMonth ? dayNumber : ''}</span>
                {hasEvent && !isToday && (
                  <div className="w-1 h-1 bg-cyan-400 rounded-full mt-1"></div>
                )}
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
};

export default CalendarPanel;