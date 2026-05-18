"use client"

import { useState } from "react"
import { Smile, Meh, Frown, Heart, Sparkles, Sun, Moon, Cloud, Zap, Coffee, X, ChevronLeft, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface MoodEntry {
  id: string
  mood: string
  note: string
  activities: string[]
  date: Date
}

const moods = [
  { id: "amazing", label: "Harika", icon: Sparkles, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  { id: "happy", label: "Mutlu", icon: Smile, color: "text-green-500", bg: "bg-green-500/10" },
  { id: "good", label: "Iyi", icon: Sun, color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: "okay", label: "Fena Degil", icon: Meh, color: "text-orange-500", bg: "bg-orange-500/10" },
  { id: "tired", label: "Yorgun", icon: Coffee, color: "text-amber-600", bg: "bg-amber-600/10" },
  { id: "sad", label: "Uzgun", icon: Frown, color: "text-purple-500", bg: "bg-purple-500/10" },
  { id: "stressed", label: "Stresli", icon: Zap, color: "text-red-500", bg: "bg-red-500/10" },
  { id: "calm", label: "Sakin", icon: Moon, color: "text-indigo-500", bg: "bg-indigo-500/10" },
]

const activities = [
  "Egzersiz", "Okuma", "Muzik", "Yuruyus", "Meditasyon", 
  "Arkadaslar", "Aile", "Is", "Uyku", "Yemek", "Film", "Oyun"
]

export function MoodTracker() {
  const [entries, setEntries] = useState<MoodEntry[]>([
    {
      id: "1",
      mood: "happy",
      note: "Bugun harika bir gun gecirdim!",
      activities: ["Yuruyus", "Muzik"],
      date: new Date(Date.now() - 86400000)
    },
    {
      id: "2", 
      mood: "good",
      note: "Uretken bir gun oldu.",
      activities: ["Is", "Okuma"],
      date: new Date(Date.now() - 172800000)
    }
  ])
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [selectedActivities, setSelectedActivities] = useState<string[]>([])
  const [note, setNote] = useState("")
  const [view, setView] = useState<"list" | "add">("list")

  const handleSave = () => {
    if (!selectedMood) return

    const newEntry: MoodEntry = {
      id: Date.now().toString(),
      mood: selectedMood,
      note,
      activities: selectedActivities,
      date: new Date()
    }

    setEntries([newEntry, ...entries])
    setSelectedMood(null)
    setSelectedActivities([])
    setNote("")
    setView("list")
  }

  const getMoodInfo = (moodId: string) => {
    return moods.find(m => m.id === moodId) || moods[0]
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / 86400000)
    
    if (days === 0) return "Bugun"
    if (days === 1) return "Dun"
    if (days < 7) return `${days} gun once`
    return date.toLocaleDateString("tr-TR", { day: "numeric", month: "short" })
  }

  const getWeekMoods = () => {
    const weekDays = ["Pzt", "Sal", "Car", "Per", "Cum", "Cmt", "Paz"]
    const today = new Date()
    const result = []
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dayIndex = (date.getDay() + 6) % 7
      
      const entry = entries.find(e => {
        const entryDate = new Date(e.date)
        return entryDate.toDateString() === date.toDateString()
      })
      
      result.push({
        day: weekDays[dayIndex],
        entry,
        isToday: i === 0
      })
    }
    
    return result
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      {view === "list" ? (
        <>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-serif">Ruh Halin Nasil?</h2>
              <p className="text-muted-foreground text-sm">Gunluk duygularini takip et</p>
            </div>
            <Button
              onClick={() => setView("add")}
              className="rounded-xl bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ekle
            </Button>
          </div>

          {/* Week Overview */}
          <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-primary/10 p-4 mb-6">
            <h3 className="text-sm font-medium mb-4 text-muted-foreground">Bu Hafta</h3>
            <div className="grid grid-cols-7 gap-2">
              {getWeekMoods().map((item, index) => {
                const moodInfo = item.entry ? getMoodInfo(item.entry.mood) : null
                const MoodIcon = moodInfo?.icon || Cloud
                
                return (
                  <div key={index} className="text-center">
                    <span className={cn(
                      "text-xs block mb-2",
                      item.isToday ? "text-primary font-medium" : "text-muted-foreground"
                    )}>
                      {item.day}
                    </span>
                    <div className={cn(
                      "w-10 h-10 mx-auto rounded-xl flex items-center justify-center transition-all",
                      item.entry 
                        ? `${moodInfo?.bg} ${moodInfo?.color}` 
                        : "bg-muted/50 text-muted-foreground/50"
                    )}>
                      <MoodIcon className="w-5 h-5" />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Entries List */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Gecmis Kayitlar</h3>
            
            {entries.length === 0 ? (
              <div className="text-center py-12 bg-card/60 rounded-2xl border border-primary/10">
                <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                <p className="text-muted-foreground">Henuz kayit yok</p>
                <p className="text-sm text-muted-foreground/70">Ilk ruh hali kaydini ekle</p>
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="space-y-3 pr-4">
                  {entries.map((entry) => {
                    const moodInfo = getMoodInfo(entry.mood)
                    const MoodIcon = moodInfo.icon
                    
                    return (
                      <div
                        key={entry.id}
                        className="bg-card/60 backdrop-blur-sm rounded-xl border border-primary/10 p-4 hover:border-primary/20 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                            moodInfo.bg, moodInfo.color
                          )}>
                            <MoodIcon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium">{moodInfo.label}</span>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(new Date(entry.date))}
                              </span>
                            </div>
                            {entry.note && (
                              <p className="text-sm text-muted-foreground mb-2">{entry.note}</p>
                            )}
                            {entry.activities.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {entry.activities.map((activity) => (
                                  <span
                                    key={activity}
                                    className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                                  >
                                    {activity}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Add Entry View */}
          <div className="mb-6">
            <Button
              variant="ghost"
              className="mb-4"
              onClick={() => setView("list")}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Geri
            </Button>
            <h2 className="text-2xl font-serif">Bugun Nasil Hissediyorsun?</h2>
          </div>

          {/* Mood Selection */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {moods.map((mood) => {
              const MoodIcon = mood.icon
              return (
                <button
                  key={mood.id}
                  onClick={() => setSelectedMood(mood.id)}
                  className={cn(
                    "p-4 rounded-xl border transition-all",
                    selectedMood === mood.id
                      ? `${mood.bg} border-current ${mood.color} scale-105`
                      : "bg-card/60 border-primary/10 hover:border-primary/20"
                  )}
                >
                  <MoodIcon className={cn(
                    "w-8 h-8 mx-auto mb-2",
                    selectedMood === mood.id ? mood.color : "text-muted-foreground"
                  )} />
                  <span className="text-xs font-medium">{mood.label}</span>
                </button>
              )
            })}
          </div>

          {/* Activities */}
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">Aktiviteler</h3>
            <div className="flex flex-wrap gap-2">
              {activities.map((activity) => (
                <button
                  key={activity}
                  onClick={() => {
                    setSelectedActivities(
                      selectedActivities.includes(activity)
                        ? selectedActivities.filter(a => a !== activity)
                        : [...selectedActivities, activity]
                    )
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm transition-all",
                    selectedActivities.includes(activity)
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 hover:bg-muted"
                  )}
                >
                  {activity}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">Not Ekle</h3>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Bugun nasil hissettigini yaz..."
              className="min-h-[100px] rounded-xl bg-card/60 border-primary/10 focus:border-primary"
            />
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={!selectedMood}
            className="w-full rounded-xl bg-primary hover:bg-primary/90 py-6"
          >
            Kaydet
          </Button>
        </>
      )}
    </div>
  )
}
