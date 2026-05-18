"use client"

import { useState } from "react"
import { Star, Plus, Check, Trash2, Gift, Heart, Sparkles, Edit2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface WishItem {
  id: string
  title: string
  description: string
  priority: "low" | "medium" | "high"
  category: string
  completed: boolean
  createdAt: Date
}

const categories = [
  { id: "travel", label: "Seyahat", icon: "✈️" },
  { id: "experience", label: "Deneyim", icon: "🎭" },
  { id: "gift", label: "Hediye", icon: "🎁" },
  { id: "goal", label: "Hedef", icon: "🎯" },
  { id: "dream", label: "Hayal", icon: "💭" },
  { id: "together", label: "Birlikte", icon: "💑" },
]

export function Wishlist() {
  const [wishes, setWishes] = useState<WishItem[]>([
    {
      id: "1",
      title: "Paris'e gitmek",
      description: "Eyfel Kulesi'ni birlikte gormek",
      priority: "high",
      category: "travel",
      completed: false,
      createdAt: new Date()
    },
    {
      id: "2",
      title: "Yildizlari izlemek",
      description: "Sehir disinda, battaniyeyle yildizlari seyretmek",
      priority: "medium",
      category: "experience",
      completed: true,
      createdAt: new Date(Date.now() - 86400000)
    },
    {
      id: "3",
      title: "Birlikte yemek yapmak",
      description: "Ozel bir aksam yemegi hazirlamak",
      priority: "low",
      category: "together",
      completed: false,
      createdAt: new Date(Date.now() - 172800000)
    }
  ])
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newWish, setNewWish] = useState({
    title: "",
    description: "",
    priority: "medium" as "low" | "medium" | "high",
    category: "dream"
  })
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all")

  const handleAdd = () => {
    if (!newWish.title.trim()) return

    const wish: WishItem = {
      id: Date.now().toString(),
      ...newWish,
      completed: false,
      createdAt: new Date()
    }

    setWishes([wish, ...wishes])
    setNewWish({ title: "", description: "", priority: "medium", category: "dream" })
    setIsAdding(false)
  }

  const toggleComplete = (id: string) => {
    setWishes(wishes.map(w => 
      w.id === id ? { ...w, completed: !w.completed } : w
    ))
  }

  const deleteWish = (id: string) => {
    setWishes(wishes.filter(w => w.id !== id))
  }

  const getCategoryInfo = (categoryId: string) => {
    return categories.find(c => c.id === categoryId) || categories[0]
  }

  const filteredWishes = wishes.filter(w => {
    if (filter === "active") return !w.completed
    if (filter === "completed") return w.completed
    return true
  })

  const completedCount = wishes.filter(w => w.completed).length

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Dilek Listesi
          </h2>
          <p className="text-muted-foreground text-sm">
            {completedCount}/{wishes.length} dilek gerceklesti
          </p>
        </div>
        <Button
          onClick={() => setIsAdding(true)}
          className="rounded-xl bg-primary hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Dilek Ekle
        </Button>
      </div>

      {/* Progress */}
      <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-primary/10 p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Ilerleme</span>
          <span className="text-sm font-medium text-primary">
            {wishes.length > 0 ? Math.round((completedCount / wishes.length) * 100) : 0}%
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
            style={{ width: `${wishes.length > 0 ? (completedCount / wishes.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { id: "all", label: "Tumu" },
          { id: "active", label: "Aktif" },
          { id: "completed", label: "Tamamlanan" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as typeof filter)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all",
              filter === tab.id
                ? "bg-primary text-primary-foreground"
                : "bg-card/60 hover:bg-card"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-card/80 backdrop-blur-sm rounded-2xl border border-primary/20 p-4 mb-6 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Yeni Dilek</h3>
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
              value={newWish.title}
              onChange={(e) => setNewWish({ ...newWish, title: e.target.value })}
              placeholder="Dilegin nedir?"
              className="rounded-xl bg-background/50 border-primary/10"
            />

            <Textarea
              value={newWish.description}
              onChange={(e) => setNewWish({ ...newWish, description: e.target.value })}
              placeholder="Detaylar..."
              className="rounded-xl bg-background/50 border-primary/10 min-h-[80px]"
            />

            {/* Category Selection */}
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Kategori</label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setNewWish({ ...newWish, category: cat.id })}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5 transition-all",
                      newWish.category === cat.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 hover:bg-muted"
                    )}
                  >
                    <span>{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Selection */}
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Oncelik</label>
              <div className="flex gap-2">
                {[
                  { id: "low", label: "Dusuk", color: "text-green-500" },
                  { id: "medium", label: "Orta", color: "text-yellow-500" },
                  { id: "high", label: "Yuksek", color: "text-red-500" }
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setNewWish({ ...newWish, priority: p.id as typeof newWish.priority })}
                    className={cn(
                      "flex-1 py-2 rounded-xl text-sm font-medium transition-all border",
                      newWish.priority === p.id
                        ? `bg-primary/10 border-primary ${p.color}`
                        : "bg-muted/50 border-transparent hover:bg-muted"
                    )}
                  >
                    <Star className={cn("w-4 h-4 mx-auto mb-1", p.color)} />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleAdd}
              disabled={!newWish.title.trim()}
              className="w-full rounded-xl bg-primary hover:bg-primary/90"
            >
              Dilek Ekle
            </Button>
          </div>
        </div>
      )}

      {/* Wishes List */}
      {filteredWishes.length === 0 ? (
        <div className="text-center py-12 bg-card/60 rounded-2xl border border-primary/10">
          <Gift className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
          <p className="text-muted-foreground">
            {filter === "completed" 
              ? "Henuz tamamlanan dilek yok" 
              : filter === "active"
              ? "Tum dilekler tamamlandi!"
              : "Henuz dilek eklenmemis"}
          </p>
        </div>
      ) : (
        <ScrollArea className="h-[400px]">
          <div className="space-y-3 pr-4">
            {filteredWishes.map((wish) => {
              const category = getCategoryInfo(wish.category)
              
              return (
                <div
                  key={wish.id}
                  className={cn(
                    "bg-card/60 backdrop-blur-sm rounded-xl border p-4 transition-all",
                    wish.completed 
                      ? "border-green-500/20 bg-green-500/5" 
                      : "border-primary/10 hover:border-primary/20"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleComplete(wish.id)}
                      className={cn(
                        "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all",
                        wish.completed
                          ? "bg-green-500 border-green-500 text-white"
                          : "border-primary/30 hover:border-primary"
                      )}
                    >
                      {wish.completed && <Check className="w-3.5 h-3.5" />}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{category.icon}</span>
                        <h4 className={cn(
                          "font-medium",
                          wish.completed && "line-through text-muted-foreground"
                        )}>
                          {wish.title}
                        </h4>
                        {wish.priority === "high" && (
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
                      {wish.description && (
                        <p className={cn(
                          "text-sm text-muted-foreground",
                          wish.completed && "line-through"
                        )}>
                          {wish.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                          {category.label}
                        </span>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={() => deleteWish(wish.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
