"use client"

import { useState } from "react"
import { Calendar, Heart, Plus, Trash2, Bell, Gift, Star, X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface SpecialDate {
  id: string
  title: string
  date: Date
  type: "anniversary" | "birthday" | "memory" | "goal" | "other"
  recurring: boolean
  reminder: boolean
}

const dateTypes = [
  { id: "anniversary", label: "Yildonumu", icon: Heart, color: "text-pink-500", bg: "bg-pink-500/10" },
  { id: "birthday", label: "Dogum Gunu", icon: Gift, color: "text-purple-500", bg: "bg-purple-500/10" },
  { id: "memory", label: "Ani", icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  { id: "goal", label: "Hedef", icon: Sparkles, color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: "other", label: "Diger", icon: Calendar, color: "text-gray-500", bg: "bg-gray-500/10" },
]

export function SpecialDates() {
  const [dates, setDates] = useState<SpecialDate[]>([
    {
      id: "1",
      title: "6 Ocak - Ozel Gun",
      date: new Date(2027, 0, 6),
      type: "anniversary",
      recurring: true,
      reminder: true
    },
    {
      id: "2",
      title: "Ilk bulusma",
      date: new Date(2024, 5, 15),
      type: "memory",
      recurring: true,
      reminder: true
    },
    {
      id: "3",
      title: "Sevgililer Gunu",
      date: new Date(2027, 1, 14),
      type: "anniversary",
      recurring: true,
      reminder: true
    }
  ])
  const [isAdding, setIsAdding] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [newDate, setNewDate] = useState({
    title: "",
    date: "",
    type: "anniversary" as SpecialDate["type"],
    recurring: false,
    reminder: true
  })

  const handleAdd = () => {
    if (!newDate.title.trim() || !newDate.date) return

    const date: SpecialDate = {
      id: Date.now().toString(),
      title: newDate.title,
      date: new Date(newDate.date),
      type: newDate.type,
      recurring: newDate.recurring,
      reminder: newDate.reminder
    }

    setDates([...dates, date].sort((a, b) => a.date.getTime() - b.date.getTime()))
    setNewDate({ title: "", date: "", type: "anniversary", recurring: false, reminder: true })
    setIsAdding(false)
  }

  const deleteDate = (id: string) => {
    setDates(dates.filter(d => d.id !== id))
  }

  const getTypeInfo = (typeId: string) => {
    return dateTypes.find(t => t.id === typeId) || dateTypes[4]
  }

  const getDaysUntil = (date: Date) => {
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    
    let targetDate = new Date(date)
    targetDate.setHours(0, 0, 0, 0)
    
    // If recurring, check this year and next year
    if (targetDate < now) {
      targetDate.setFullYear(now.getFullYear())
      if (targetDate < now) {
        targetDate.setFullYear(now.getFullYear() + 1)
      }
    }
    
    const diff = targetDate.getTime() - now.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
  }

  const getUpcomingDates = () => {
    return [...dates]
      .map(d => ({ ...d, daysUntil: getDaysUntil(d.date) }))
      .sort((a, b) => a.daysUntil - b.daysUntil)
      .slice(0, 5)
  }

  // Calendar helpers
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = (firstDay.getDay() + 6) % 7 // Monday = 0
    
    const days = []
    
    // Previous month days
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevDate = new Date(year, month, -startingDayOfWeek + i + 1)
      days.push({ date: prevDate, isCurrentMonth: false })
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true })
    }
    
    // Next month days
    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false })
    }
    
    return days
  }

  const hasEventOnDate = (date: Date) => {
    return dates.some(d => {
      const eventDate = new Date(d.date)
      return eventDate.getDate() === date.getDate() && 
             eventDate.getMonth() === date.getMonth()
    })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear()
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" />
            Ozel Gunler
          </h2>
          <p className="text-muted-foreground text-sm">Onemli tarihleri unutma</p>
        </div>
        <Button
          onClick={() => setIsAdding(true)}
          className="rounded-xl bg-primary hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tarih Ekle
        </Button>
      </div>

      {/* Mini Calendar */}
      <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-primary/10 p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h3 className="font-medium">
            {currentMonth.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}
          </h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Pzt", "Sal", "Car", "Per", "Cum", "Cmt", "Paz"].map((day) => (
            <div key={day} className="text-center text-xs text-muted-foreground py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {getDaysInMonth(currentMonth).map((day, index) => {
            const hasEvent = hasEventOnDate(day.date)
            const today = isToday(day.date)
            
            return (
              <div
                key={index}
                className={cn(
                  "aspect-square flex flex-col items-center justify-center rounded-lg text-sm relative",
                  !day.isCurrentMonth && "text-muted-foreground/30",
                  today && "bg-primary text-primary-foreground font-medium",
                  hasEvent && !today && "bg-primary/10 text-primary font-medium"
                )}
              >
                {day.date.getDate()}
                {hasEvent && (
                  <span className={cn(
                    "absolute bottom-1 w-1 h-1 rounded-full",
                    today ? "bg-primary-foreground" : "bg-primary"
                  )} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-card/80 backdrop-blur-sm rounded-2xl border border-primary/20 p-4 mb-6 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Yeni Ozel Gun</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsAdding(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <Input
              value={newDate.title}
              onChange={(e) => setNewDate({ ...newDate, title: e.target.value })}
              placeholder="Gunun adi"
              className="rounded-xl bg-background/50 border-primary/10"
            />

            <Input
              type="date"
              value={newDate.date}
              onChange={(e) => setNewDate({ ...newDate, date: e.target.value })}
              className="rounded-xl bg-background/50 border-primary/10"
            />

            {/* Type Selection */}
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Tur</label>
              <div className="flex flex-wrap gap-2">
                {dateTypes.map((type) => {
                  const TypeIcon = type.icon
                  return (
                    <button
                      key={type.id}
                      onClick={() => setNewDate({ ...newDate, type: type.id as SpecialDate["type"] })}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5 transition-all",
                        newDate.type === type.id
                          ? `${type.bg} ${type.color}`
                          : "bg-muted/50 hover:bg-muted"
                      )}
                    >
                      <TypeIcon className="w-3.5 h-3.5" />
                      {type.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Options */}
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newDate.recurring}
                  onChange={(e) => setNewDate({ ...newDate, recurring: e.target.checked })}
                  className="rounded border-primary/30"
                />
                <span className="text-sm">Her yil tekrarla</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newDate.reminder}
                  onChange={(e) => setNewDate({ ...newDate, reminder: e.target.checked })}
                  className="rounded border-primary/30"
                />
                <span className="text-sm">Hatirlatici</span>
              </label>
            </div>

            <Button
              onClick={handleAdd}
              disabled={!newDate.title.trim() || !newDate.date}
              className="w-full rounded-xl bg-primary hover:bg-primary/90"
            >
              Kaydet
            </Button>
          </div>
        </div>
      )}

      {/* Upcoming Dates */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Yaklasan Gunler</h3>
        {getUpcomingDates().length === 0 ? (
          <div className="text-center py-8 bg-card/60 rounded-2xl border border-primary/10">
            <Calendar className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-muted-foreground">Henuz ozel gun eklenmemis</p>
          </div>
        ) : (
          <div className="space-y-3">
            {getUpcomingDates().map((date) => {
              const typeInfo = getTypeInfo(date.type)
              const TypeIcon = typeInfo.icon
              
              return (
                <div
                  key={date.id}
                  className={cn(
                    "bg-card/60 backdrop-blur-sm rounded-xl border p-4 transition-all",
                    date.daysUntil <= 7 
                      ? "border-primary/30 bg-primary/5" 
                      : "border-primary/10 hover:border-primary/20"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      typeInfo.bg, typeInfo.color
                    )}>
                      <TypeIcon className="w-5 h-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{date.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(date.date)}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      {date.daysUntil === 0 ? (
                        <span className="text-primary font-medium">Bugun!</span>
                      ) : date.daysUntil === 1 ? (
                        <span className="text-primary font-medium">Yarin</span>
                      ) : (
                        <span className="text-muted-foreground">
                          {date.daysUntil} gun
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {date.reminder && (
                        <Bell className="w-4 h-4 text-muted-foreground" />
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteDate(date.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* All Dates */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Tum Ozel Gunler</h3>
        <ScrollArea className="h-[200px]">
          <div className="space-y-2 pr-4">
            {dates.map((date) => {
              const typeInfo = getTypeInfo(date.type)
              
              return (
                <div
                  key={date.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-all"
                >
                  <span className={cn("w-2 h-2 rounded-full", typeInfo.color.replace("text-", "bg-"))} />
                  <span className="flex-1 text-sm truncate">{date.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {date.date.toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                  </span>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
