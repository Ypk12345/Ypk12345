"use client"

import { useState, useEffect } from "react"
import { 
  Settings as SettingsIcon,
  User,
  Bell,
  Palette,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Globe,
  Shield,
  Trash2,
  Download,
  LogOut,
  ChevronRight,
  Check,
  Heart,
  Sparkles
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/lib/auth-context"
import { useTheme } from "@/lib/theme-context"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface SettingsState {
  notifications: boolean
  sounds: boolean
  animations: boolean
  autoSave: boolean
  language: string
  accentColor: string
}

const accentColors = [
  { name: "Pembe", value: "pink", color: "bg-pink-500" },
  { name: "Mor", value: "purple", color: "bg-purple-500" },
  { name: "Mavi", value: "blue", color: "bg-blue-500" },
  { name: "Yesil", value: "green", color: "bg-green-500" },
  { name: "Turuncu", value: "orange", color: "bg-orange-500" },
  { name: "Kirmizi", value: "red", color: "bg-red-500" },
]

export function Settings() {
  const { user, logout, updateProfile } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [settings, setSettings] = useState<SettingsState>({
    notifications: true,
    sounds: true,
    animations: true,
    autoSave: true,
    language: "tr",
    accentColor: "pink",
  })
  const [showSaved, setShowSaved] = useState(false)

  // LocalStorage'dan ayarlari yukle
  useEffect(() => {
    if (user) {
      const savedSettings = localStorage.getItem(`meyra_settings_${user.id}`)
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings))
      }
    }
  }, [user])

  // Ayarlari kaydet
  const saveSettings = (newSettings: SettingsState) => {
    setSettings(newSettings)
    if (user) {
      localStorage.setItem(`meyra_settings_${user.id}`, JSON.stringify(newSettings))
    }
    setShowSaved(true)
    setTimeout(() => setShowSaved(false), 2000)
  }

  const updateSetting = (key: keyof SettingsState, value: boolean | string) => {
    const newSettings = { ...settings, [key]: value }
    saveSettings(newSettings)
  }

  const exportData = () => {
    if (!user) return

    const data = {
      user: user,
      settings: settings,
      notes: localStorage.getItem("meyra_notes"),
      friends: localStorage.getItem(`meyra_all_friends`),
      tasks: localStorage.getItem(`meyra_tasks_${user.id}`),
      rewards: localStorage.getItem(`meyra_rewards_${user.id}`),
      points: localStorage.getItem(`meyra_points_${user.id}`),
      gallery: localStorage.getItem("meyra_gallery"),
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `meyra-backup-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearAllData = () => {
    if (!user) return

    // Kullanici verilerni temizle
    localStorage.removeItem(`meyra_tasks_${user.id}`)
    localStorage.removeItem(`meyra_rewards_${user.id}`)
    localStorage.removeItem(`meyra_points_${user.id}`)
    localStorage.removeItem(`meyra_streak_${user.id}`)
    localStorage.removeItem(`meyra_settings_${user.id}`)
    localStorage.removeItem("meyra_notes")
    localStorage.removeItem("meyra_gallery")

    // Cikis yap
    logout()
  }

  return (
    <section className="min-h-screen p-4 md:p-8 pt-20">
      <div className="max-w-2xl mx-auto">
        {/* Saved Toast */}
        {showSaved && (
          <div className="fixed top-24 right-4 z-50 bg-green-500 text-white px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 animate-in slide-in-from-right">
            <Check className="w-4 h-4" />
            <span>Kaydedildi</span>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <SettingsIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-serif">Ayarlar</h1>
            <p className="text-sm text-muted-foreground">Uygulamayi kisisellestur</p>
          </div>
        </div>

        {/* Appearance Section */}
        <Card className="p-6 mb-4 bg-card/60 backdrop-blur-sm">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            Gorunum
          </h2>

          {/* Theme Toggle */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              {theme === "dark" ? (
                <Moon className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-500" />
              )}
              <div>
                <p className="font-medium">Tema</p>
                <p className="text-sm text-muted-foreground">
                  {theme === "dark" ? "Karanlik mod" : "Aydinlik mod"}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={toggleTheme} className="rounded-full">
              {theme === "dark" ? "Aydinlik" : "Karanlik"}
            </Button>
          </div>

          <Separator className="my-2" />

          {/* Accent Color */}
          <div className="py-3">
            <p className="font-medium mb-3">Vurgu Rengi</p>
            <div className="flex flex-wrap gap-3">
              {accentColors.map((color) => (
                <button
                  key={color.value}
                  onClick={() => updateSetting("accentColor", color.value)}
                  className={`w-10 h-10 rounded-full ${color.color} transition-transform hover:scale-110 ${
                    settings.accentColor === color.value ? "ring-2 ring-offset-2 ring-primary" : ""
                  }`}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          <Separator className="my-2" />

          {/* Animations Toggle */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Animasyonlar</p>
                <p className="text-sm text-muted-foreground">Hareketli efektler</p>
              </div>
            </div>
            <Switch
              checked={settings.animations}
              onCheckedChange={(checked) => updateSetting("animations", checked)}
            />
          </div>
        </Card>

        {/* Notifications Section */}
        <Card className="p-6 mb-4 bg-card/60 backdrop-blur-sm">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Bildirimler
          </h2>

          {/* Notifications Toggle */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Bildirimler</p>
                <p className="text-sm text-muted-foreground">Uygulama icin bildirimleri</p>
              </div>
            </div>
            <Switch
              checked={settings.notifications}
              onCheckedChange={(checked) => updateSetting("notifications", checked)}
            />
          </div>

          <Separator className="my-2" />

          {/* Sounds Toggle */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              {settings.sounds ? (
                <Volume2 className="w-5 h-5 text-muted-foreground" />
              ) : (
                <VolumeX className="w-5 h-5 text-muted-foreground" />
              )}
              <div>
                <p className="font-medium">Sesler</p>
                <p className="text-sm text-muted-foreground">Efekt sesleri</p>
              </div>
            </div>
            <Switch
              checked={settings.sounds}
              onCheckedChange={(checked) => updateSetting("sounds", checked)}
            />
          </div>
        </Card>

        {/* Data Section */}
        <Card className="p-6 mb-4 bg-card/60 backdrop-blur-sm">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Veri ve Gizlilik
          </h2>

          {/* Auto Save */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Otomatik Kaydet</p>
                <p className="text-sm text-muted-foreground">Degisiklikleri otomatik kaydet</p>
              </div>
            </div>
            <Switch
              checked={settings.autoSave}
              onCheckedChange={(checked) => updateSetting("autoSave", checked)}
            />
          </div>

          <Separator className="my-2" />

          {/* Export Data */}
          <button
            onClick={exportData}
            className="flex items-center justify-between w-full py-3 hover:bg-muted/50 rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Download className="w-5 h-5 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium">Verileri Indir</p>
                <p className="text-sm text-muted-foreground">Tum verilerini yedekle</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <Separator className="my-2" />

          {/* Delete Data */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="flex items-center justify-between w-full py-3 hover:bg-destructive/10 rounded-lg px-2 -mx-2 transition-colors text-destructive">
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5" />
                  <div className="text-left">
                    <p className="font-medium">Tum Verileri Sil</p>
                    <p className="text-sm opacity-70">Bu islem geri alinamaz</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
                <AlertDialogDescription>
                  Bu islem tum verilerinizi kalici olarak silecek ve hesabinizdan cikis yapilacak. 
                  Bu islem geri alinamaz.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Vazgec</AlertDialogCancel>
                <AlertDialogAction onClick={clearAllData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Evet, Sil
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Card>

        {/* Account Section */}
        <Card className="p-6 mb-4 bg-card/60 backdrop-blur-sm">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Hesap
          </h2>

          {user && (
            <div className="flex items-center gap-4 py-3 mb-2">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center">
                <Heart className="w-7 h-7 text-primary-foreground" />
              </div>
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
          )}

          <Separator className="my-2" />

          {/* Logout */}
          <button
            onClick={logout}
            className="flex items-center justify-between w-full py-3 hover:bg-muted/50 rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium">Cikis Yap</p>
                <p className="text-sm text-muted-foreground">Hesabindan cikis yap</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </Card>

        {/* App Info */}
        <Card className="p-6 bg-card/60 backdrop-blur-sm text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <h3 className="font-serif text-lg mb-1">Meyra</h3>
          <p className="text-sm text-muted-foreground mb-2">Surum 1.0.0</p>
          <p className="text-xs text-muted-foreground">Sevgiyle yapildi</p>
        </Card>
      </div>
    </section>
  )
}
