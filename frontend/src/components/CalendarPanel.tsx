"use client"

import type React from "react"
import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

const CalendarPanel: React.FC = () => {
  const days = ["L", "M", "M", "J", "V", "S", "D"]

  const [currentDate, setCurrentDate] = useState(new Date())

  // Events data
  const events = [
    { id: "01", title: "Assemblée Générale", datetime: "Jeu 05 juin 08h", color: "bg-purple-500" },
    { id: "02", title: "Inventaire", datetime: "Ven 06 juin 10h", color: "bg-orange-500" },
  ]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month, 1).getDay()
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const monthNames = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"]

  return (
    <div className="h-full p-3 flex flex-col">
      {/* Date à Retenir Button */}
      <div className="flex justify-center w-full mb-3">
        <button className="py-1.5 px-3 rounded-full bg-pink-500 text-white font-medium text-xs transition-transform hover:scale-[1.02]">
          Date à Retenir
        </button>
      </div>

      {/* Events List */}
      <div className="space-y-2 mb-4 flex-shrink-0">
        {events.map((event) => (
          <div key={event.id} className="flex items-center gap-2 p-2 rounded-lg">
            <div
              className={`w-6 h-6 rounded-full ${event.color} flex items-center justify-center text-white text-xs font-bold`}
            >
              {event.id}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-black text-xs truncate">{event.title}</div>
              <div className="text-xs text-black opacity-80 truncate">{event.datetime}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Calendar Header */}
      <div className="mb-3">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-bold text-black">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex gap-1">
            <button
              onClick={handlePrevMonth}
              className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center transition-colors hover:bg-white/30"
            >
              <ChevronLeft className="w-3 h-3 text-black" />
            </button>
            <button
              onClick={handleNextMonth}
              className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center transition-colors hover:bg-white/30"
            >
              <ChevronRight className="w-3 h-3 text-black" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 min-h-0">
        <div className="grid grid-cols-7 gap-0.5 h-full">
          {/* Days header */}
          {days.map((day, index) => (
            <div key={index} className="text-center text-xs font-bold py-1 text-black">
              {day}
            </div>
          ))}

          {/* Calendar dates */}
          {(() => {
            const daysInMonth = getDaysInMonth(currentDate)
            const firstDay = getFirstDayOfMonth(currentDate)
            const totalDays = Math.ceil((daysInMonth + firstDay) / 7) * 7
            const today = new Date()

            return Array.from({ length: totalDays }, (_, i) => {
              const dayNumber = i - (firstDay - 1)
              const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth
              const isToday =
                isCurrentMonth &&
                today.getDate() === dayNumber &&
                today.getMonth() === currentDate.getMonth() &&
                today.getFullYear() === currentDate.getFullYear()

              const hasEvent = events.some((event) => {
                const eventDate = Number.parseInt(event.datetime.split(" ")[1])
                return eventDate === dayNumber
              })

              return (
                <div
                  key={i}
                  className={`h-6 flex flex-col items-center justify-center text-xs relative
                    ${!isCurrentMonth ? "text-black opacity-40" : "text-black font-bold"}
                    ${hasEvent ? "text-cyan-400" : ""}
                    ${isToday ? "bg-cyan-400 text-white rounded-full" : ""}
                    transition-transform hover:scale-110 cursor-pointer
                  `}
                >
                  <span>{isCurrentMonth ? dayNumber : ""}</span>
                  {hasEvent && !isToday && (
                    <div className="w-0.5 h-0.5 bg-cyan-400 rounded-full absolute bottom-0.5"></div>
                  )}
                </div>
              )
            })
          })()}
        </div>
      </div>
    </div>
  )
}

export default CalendarPanel
