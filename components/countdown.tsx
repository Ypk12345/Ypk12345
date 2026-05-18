"use client"

import { useState, useEffect } from "react"
import { differenceInDays, differenceInHours, differenceInMinutes, differenceInSeconds } from "date-fns"

interface CountdownProps {
  targetDate: Date
}

export function Countdown({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date()
      const days = differenceInDays(targetDate, now)
      const hours = differenceInHours(targetDate, now) % 24
      const minutes = differenceInMinutes(targetDate, now) % 60
      const seconds = differenceInSeconds(targetDate, now) % 60

      setTimeLeft({ days, hours, minutes, seconds })
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [targetDate])

  const timeUnits = [
    { value: timeLeft.days, label: "Gun" },
    { value: timeLeft.hours, label: "Saat" },
    { value: timeLeft.minutes, label: "Dakika" },
    { value: timeLeft.seconds, label: "Saniye" },
  ]

  return (
    <div className="flex flex-wrap justify-center gap-3 md:gap-6">
      {timeUnits.map((unit, index) => (
        <div
          key={unit.label}
          className="flex flex-col items-center"
        >
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/20 rounded-2xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity" />
            <div className="relative w-20 h-20 md:w-28 md:h-28 rounded-2xl bg-card/90 backdrop-blur-md border border-primary/20 flex items-center justify-center shadow-xl">
              <span className="text-3xl md:text-5xl font-light bg-gradient-to-br from-primary to-accent/80 bg-clip-text text-transparent">
                {unit.value.toString().padStart(2, "0")}
              </span>
            </div>
            {index < timeUnits.length - 1 && (
              <div className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 text-2xl text-primary/30">
                :
              </div>
            )}
          </div>
          <span className="mt-3 text-xs md:text-sm text-muted-foreground uppercase tracking-[0.2em]">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  )
}
