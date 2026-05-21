"use client"

import { useState, useEffect } from "react"
import { 
  Target, 
  CheckCircle2, 
  Circle, 
  Trophy, 
  Flame, 
  Star, 
  Gift, 
  Sparkles,
  Plus,
  X,
  Clock,
  Calendar,
  Zap,
  Heart,
  Camera,
  BookOpen,
  MessageCircle,
  Users
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"

interface Task {
  id: string
  title: string
  description: string
  points: number
  completed: boolean
  type: "daily" | "weekly" | "special"
  icon: string
  category: string
}

interface Reward {
  id: string
  name: string
  description: string
  pointsCost: number
  icon: string
  unlocked: boolean
  claimed: boolean
}

const defaultTasks: Omit<Task, "id" | "completed">[] = [
  { title: "Gunluk giris yap", description: "Uygulamamizi ziyaret et", points: 10, type: "daily", icon: "heart", category: "Genel" },
  { title: "Bir not yaz", description: "Yeni bir not olustur", points: 15, type: "daily", icon: "book", category: "Notlar" },
  { title: "Galeriye foto ekle", description: "Bir aninizi kaydedin", points: 20, type: "daily", icon: "camera", category: "Galeri" },
  { title: "Ruh halini kaydet", description: "Bugunki duygunu isaretle", points: 10, type: "daily", icon: "smile", category: "Ruh Hali" },
  { title: "Arkadasina mesaj at", description: "Bir arkadasinla sohbet et", points: 15, type: "daily", icon: "message", category: "Sosyal" },
  { title: "5 gun ust uste giris yap", description: "Seri olustur", points: 50, type: "weekly", icon: "flame", category: "Seri" },
  { title: "10 not yaz", description: "Haftada 10 not olustur", points: 100, type: "weekly", icon: "book", category: "Notlar" },
  { title: "3 arkadas ekle", description: "Yeni arkadasliklar kur", points: 75, type: "weekly", icon: "users", category: "Sosyal" },
  { title: "Ozel gun ekle", description: "Takvime ozel bir gun kaydet", points: 30, type: "special", icon: "calendar", category: "Takvim" },
  { title: "Dilek listesi olustur", description: "3 dilek ekle", points: 40, type: "special", icon: "star", category: "Dilekler" },
]

const defaultRewards: Omit<Reward, "id" | "unlocked" | "claimed">[] = [
  { name: "Bronz Kalp", description: "Ilk 50 puanini kazandin!", pointsCost: 50, icon: "heart-bronze" },
  { name: "Gumus Yildiz", description: "100 puana ulastin!", pointsCost: 100, icon: "star-silver" },
  { name: "Altin Kupa", description: "250 puan - harika!", pointsCost: 250, icon: "trophy-gold" },
  { name: "Elmas Tac", description: "500 puan - muhteser!", pointsCost: 500, icon: "crown-diamond" },
  { name: "Ozel Tema", description: "Ozel renkler ac", pointsCost: 150, icon: "palette" },
  { name: "VIP Rozeti", description: "Profilinde ozel rozet", pointsCost: 300, icon: "badge" },
  { name: "Sihirli Animasyon", description: "Ekstra animasyonlar", pointsCost: 200, icon: "sparkles" },
  { name: "Super Kullanici", description: "1000 puan efsanesi!", pointsCost: 1000, icon: "zap" },
]

const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case "heart": return Heart
    case "book": return BookOpen
    case "camera": return Camera
    case "smile": return Sparkles
    case "message": return MessageCircle
    case "flame": return Flame
    case "users": return Users
    case "calendar": return Calendar
    case "star": return Star
    default: return Target
  }
}

export function Tasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [rewards, setRewards] = useState<Reward[]>([])
  const [totalPoints, setTotalPoints] = useState(0)
  const [streak, setStreak] = useState(0)
  const [activeTab, setActiveTab] = useState<"tasks" | "rewards">("tasks")
  const [activeTaskType, setActiveTaskType] = useState<"daily" | "weekly" | "special">("daily")
  const [showCelebration, setShowCelebration] = useState(false)
  const [celebrationText, setCelebrationText] = useState("")

  // LocalStorage'dan verileri yukle
  useEffect(() => {
    if (user) {
      const savedTasks = localStorage.getItem(`meyra_tasks_${user.id}`)
      const savedRewards = localStorage.getItem(`meyra_rewards_${user.id}`)
      const savedPoints = localStorage.getItem(`meyra_points_${user.id}`)
      const savedStreak = localStorage.getItem(`meyra_streak_${user.id}`)
      const lastLogin = localStorage.getItem(`meyra_last_login_${user.id}`)
      
      // Gunluk gorevleri sifirla (yeni gun)
      const today = new Date().toDateString()
      const shouldResetDaily = lastLogin !== today
      
      if (savedTasks && !shouldResetDaily) {
        setTasks(JSON.parse(savedTasks))
      } else {
        // Yeni gorevler olustur veya gunluk gorevleri sifirla
        const existingTasks = savedTasks ? JSON.parse(savedTasks) : []
        const initialTasks = defaultTasks.map((t, i) => {
          const existingTask = existingTasks.find((et: Task) => et.title === t.title)
          if (t.type === "daily") {
            return { ...t, id: `task-${i}`, completed: false }
          }
          return existingTask || { ...t, id: `task-${i}`, completed: false }
        })
        setTasks(initialTasks)
      }
      
      if (savedRewards) {
        setRewards(JSON.parse(savedRewards))
      } else {
        const initialRewards = defaultRewards.map((r, i) => ({
          ...r,
          id: `reward-${i}`,
          unlocked: false,
          claimed: false
        }))
        setRewards(initialRewards)
      }
      
      if (savedPoints) setTotalPoints(parseInt(savedPoints))
      if (savedStreak) setStreak(parseInt(savedStreak))
      
      // Streak kontrolu
      if (lastLogin) {
        const lastDate = new Date(lastLogin)
        const todayDate = new Date()
        const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))
        
        if (diffDays === 1) {
          // Ardisik gun, streak devam
          const newStreak = (parseInt(savedStreak || "0") || 0) + 1
          setStreak(newStreak)
          localStorage.setItem(`meyra_streak_${user.id}`, newStreak.toString())
        } else if (diffDays > 1) {
          // Streak kirildi
          setStreak(1)
          localStorage.setItem(`meyra_streak_${user.id}`, "1")
        }
      } else {
        setStreak(1)
        localStorage.setItem(`meyra_streak_${user.id}`, "1")
      }
      
      localStorage.setItem(`meyra_last_login_${user.id}`, today)
    }
  }, [user])

  // Verileri kaydet
  useEffect(() => {
    if (user && tasks.length > 0) {
      localStorage.setItem(`meyra_tasks_${user.id}`, JSON.stringify(tasks))
    }
  }, [tasks, user])

  useEffect(() => {
    if (user && rewards.length > 0) {
      localStorage.setItem(`meyra_rewards_${user.id}`, JSON.stringify(rewards))
    }
  }, [rewards, user])

  useEffect(() => {
    if (user) {
      localStorage.setItem(`meyra_points_${user.id}`, totalPoints.toString())
      
      // Odul kilidini ac
      const updatedRewards = rewards.map(r => ({
        ...r,
        unlocked: totalPoints >= r.pointsCost
      }))
      
      const newlyUnlocked = updatedRewards.find(r => r.unlocked && !rewards.find(or => or.id === r.id)?.unlocked)
      if (newlyUnlocked) {
        setCelebrationText(`${newlyUnlocked.name} odulunu kazandin!`)
        setShowCelebration(true)
        setTimeout(() => setShowCelebration(false), 3000)
      }
      
      setRewards(updatedRewards)
    }
  }, [totalPoints, user])

  const completeTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task || task.completed) return

    setTasks(tasks.map(t => 
      t.id === taskId ? { ...t, completed: true } : t
    ))

    const newPoints = totalPoints + task.points
    setTotalPoints(newPoints)

    setCelebrationText(`+${task.points} puan kazandin!`)
    setShowCelebration(true)
    setTimeout(() => setShowCelebration(false), 2000)
  }

  const claimReward = (rewardId: string) => {
    const reward = rewards.find(r => r.id === rewardId)
    if (!reward || !reward.unlocked || reward.claimed) return

    setRewards(rewards.map(r => 
      r.id === rewardId ? { ...r, claimed: true } : r
    ))

    setCelebrationText(`${reward.name} oduluun talep edildi!`)
    setShowCelebration(true)
    setTimeout(() => setShowCelebration(false), 2000)
  }

  const filteredTasks = tasks.filter(t => t.type === activeTaskType)
  const completedTasks = filteredTasks.filter(t => t.completed).length
  const progressPercent = filteredTasks.length > 0 ? (completedTasks / filteredTasks.length) * 100 : 0

  const getRewardIcon = (iconName: string) => {
    switch (iconName) {
      case "heart-bronze": return <Heart className="w-8 h-8 text-amber-600" />
      case "star-silver": return <Star className="w-8 h-8 text-slate-400" />
      case "trophy-gold": return <Trophy className="w-8 h-8 text-yellow-500" />
      case "crown-diamond": return <Sparkles className="w-8 h-8 text-cyan-400" />
      case "palette": return <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500" />
      case "badge": return <Gift className="w-8 h-8 text-primary" />
      case "sparkles": return <Sparkles className="w-8 h-8 text-yellow-400" />
      case "zap": return <Zap className="w-8 h-8 text-yellow-500" />
      default: return <Gift className="w-8 h-8 text-muted-foreground" />
    }
  }

  return (
    <section className="min-h-screen p-4 md:p-8 pt-20">
      <div className="max-w-4xl mx-auto">
        {/* Celebration Overlay */}
        {showCelebration && (
          <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            <div className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl shadow-2xl animate-bounce flex items-center gap-3">
              <Sparkles className="w-6 h-6" />
              <span className="text-lg font-semibold">{celebrationText}</span>
            </div>
          </div>
        )}

        {/* Header Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">{totalPoints}</p>
                <p className="text-xs text-muted-foreground">Toplam Puan</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-orange-500/10 to-orange-500/5 border-orange-500/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-500">{streak}</p>
                <p className="text-xs text-muted-foreground">Gun Serisi</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-500">{tasks.filter(t => t.completed).length}</p>
                <p className="text-xs text-muted-foreground">Tamamlanan</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-500">{rewards.filter(r => r.unlocked).length}</p>
                <p className="text-xs text-muted-foreground">Odul Acildi</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tab Buttons */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === "tasks" ? "default" : "outline"}
            onClick={() => setActiveTab("tasks")}
            className="flex-1 rounded-xl"
          >
            <Target className="w-4 h-4 mr-2" />
            Gorevler
          </Button>
          <Button
            variant={activeTab === "rewards" ? "default" : "outline"}
            onClick={() => setActiveTab("rewards")}
            className="flex-1 rounded-xl"
          >
            <Gift className="w-4 h-4 mr-2" />
            Oduller
          </Button>
        </div>

        {activeTab === "tasks" ? (
          <>
            {/* Task Type Filter */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              <Button
                size="sm"
                variant={activeTaskType === "daily" ? "default" : "outline"}
                onClick={() => setActiveTaskType("daily")}
                className="rounded-full"
              >
                <Clock className="w-4 h-4 mr-2" />
                Gunluk
              </Button>
              <Button
                size="sm"
                variant={activeTaskType === "weekly" ? "default" : "outline"}
                onClick={() => setActiveTaskType("weekly")}
                className="rounded-full"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Haftalik
              </Button>
              <Button
                size="sm"
                variant={activeTaskType === "special" ? "default" : "outline"}
                onClick={() => setActiveTaskType("special")}
                className="rounded-full"
              >
                <Star className="w-4 h-4 mr-2" />
                Ozel
              </Button>
            </div>

            {/* Progress */}
            <Card className="p-4 mb-6 bg-card/60 backdrop-blur-sm">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Ilerleme</span>
                <span className="font-medium">{completedTasks}/{filteredTasks.length}</span>
              </div>
              <Progress value={progressPercent} className="h-2" />
            </Card>

            {/* Task List */}
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const IconComponent = getIconComponent(task.icon)
                return (
                  <Card 
                    key={task.id}
                    className={`p-4 transition-all ${
                      task.completed 
                        ? "bg-green-500/10 border-green-500/30" 
                        : "bg-card/60 backdrop-blur-sm hover:bg-card/80"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => completeTask(task.id)}
                        disabled={task.completed}
                        className="shrink-0"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        ) : (
                          <Circle className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" />
                        )}
                      </button>

                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <IconComponent className="w-5 h-5 text-primary" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                          {task.title}
                        </h3>
                        <p className="text-sm text-muted-foreground truncate">{task.description}</p>
                      </div>

                      <Badge variant="secondary" className="shrink-0">
                        +{task.points} puan
                      </Badge>
                    </div>
                  </Card>
                )
              })}
            </div>
          </>
        ) : (
          /* Rewards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rewards.map((reward) => (
              <Card 
                key={reward.id}
                className={`p-6 transition-all ${
                  reward.claimed 
                    ? "bg-primary/10 border-primary/30" 
                    : reward.unlocked 
                    ? "bg-green-500/10 border-green-500/30 hover:shadow-lg" 
                    : "bg-card/60 backdrop-blur-sm opacity-60"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                    reward.unlocked ? "bg-white/10" : "bg-muted"
                  }`}>
                    {getRewardIcon(reward.icon)}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{reward.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{reward.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="font-medium">{reward.pointsCost}</span>
                        <span className="text-muted-foreground">puan</span>
                      </div>

                      {reward.claimed ? (
                        <Badge className="bg-primary text-primary-foreground">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Alindi
                        </Badge>
                      ) : reward.unlocked ? (
                        <Button size="sm" onClick={() => claimReward(reward.id)} className="rounded-full">
                          <Gift className="w-4 h-4 mr-1" />
                          Talep Et
                        </Button>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">
                          {reward.pointsCost - totalPoints} puan daha
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
