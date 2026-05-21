"use client"

import { useState, useEffect } from "react"
import { Heart, Sparkles, Star, ArrowDown, Camera, BookOpen, MessageCircle, Users, Smile, Calendar, Target, Settings as SettingsIcon, Flame, Trophy } from "lucide-react"
import { Header } from "@/components/header"
import { AuthModal } from "@/components/auth-modal"
import { AnimatedBackground } from "@/components/animated-background"
import { Countdown } from "@/components/countdown"
import { Gallery } from "@/components/gallery"
import { Notes } from "@/components/notes"
import { Chat } from "@/components/chat"
import { Friends } from "@/components/friends"
import { Profile } from "@/components/profile"
import { MusicPlayer } from "@/components/music-player"
import { MoodTracker } from "@/components/mood-tracker"
import { Wishlist } from "@/components/wishlist"
import { SpecialDates } from "@/components/special-dates"
import { Tasks } from "@/components/tasks"
import { Settings } from "@/components/settings"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"

export default function Home() {
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("home")
  const [showSplash, setShowSplash] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [userPoints, setUserPoints] = useState(0)
  const [userStreak, setUserStreak] = useState(0)
  const { user, isLoading } = useAuth()

  // Target date: January 6, 2027
  const targetDate = new Date(2027, 0, 6, 0, 0, 0)

  // Load user points and streak
  useEffect(() => {
    if (user) {
      const points = localStorage.getItem(`meyra_points_${user.id}`)
      const streak = localStorage.getItem(`meyra_streak_${user.id}`)
      if (points) setUserPoints(parseInt(points))
      if (streak) setUserStreak(parseInt(streak))
    }
  }, [user, activeSection])

  // Splash screen with 5 second loading animation
  useEffect(() => {
    if (showSplash) {
      const duration = 5000 // 5 seconds
      const interval = 50 // Update every 50ms
      const increment = 100 / (duration / interval)
      
      const timer = setInterval(() => {
        setLoadingProgress((prev) => {
          const next = prev + increment
          if (next >= 100) {
            clearInterval(timer)
            setTimeout(() => setShowSplash(false), 200)
            return 100
          }
          return next
        })
      }, interval)

      return () => clearInterval(timer)
    }
  }, [showSplash])

  // Splash screen
  if (showSplash) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "0.5s" }} />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center">
          {/* Logo/Icon */}
          <div className="w-24 h-24 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center shadow-2xl shadow-primary/30 animate-pulse">
            <Heart className="w-12 h-12 text-primary-foreground" />
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-6xl font-serif mb-4 tracking-tight">
            <span className="bg-gradient-to-r from-primary via-primary to-accent/80 bg-clip-text text-transparent">
              Meyra
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-muted-foreground mb-12 text-lg">6 Ocak&apos;a ozel geri sayim</p>

          {/* Loading bar container */}
          <div className="w-64 mx-auto">
            <div className="h-2 bg-muted rounded-full overflow-hidden mb-3">
              <div 
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-100 ease-out"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            
            {/* Loading text and percentage */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: "3s" }} />
                Yukleniyor...
              </span>
              <span className="text-primary font-medium">{Math.round(loadingProgress)}%</span>
            </div>
          </div>

          {/* Floating hearts animation */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <Heart
                key={i}
                className="absolute text-primary/20 animate-bounce"
                style={{
                  left: `${15 + i * 15}%`,
                  top: `${20 + (i % 3) * 25}%`,
                  width: `${16 + (i % 3) * 8}px`,
                  height: `${16 + (i % 3) * 8}px`,
                  animationDelay: `${i * 0.3}s`,
                  animationDuration: `${2 + (i % 2)}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return null // Splash screen zaten gosteriliyor
  }

  const features = [
    { icon: Target, label: "Gorevler", id: "tasks", desc: "Gorevlerini tamamla" },
    { icon: Camera, label: "Galeri", id: "gallery", desc: "Anilirini sakla" },
    { icon: BookOpen, label: "Notlar", id: "notes", desc: "Fikirlerini yaz" },
    { icon: MessageCircle, label: "Sohbet", id: "chat", desc: "Mesajlas" },
    { icon: Users, label: "Arkadaslar", id: "friends", desc: "Baglantida kal" },
    { icon: Smile, label: "Ruh Hali", id: "mood", desc: "Duygularini takip et" },
    { icon: Star, label: "Dilekler", id: "wishlist", desc: "Hayallerini listele" },
    { icon: Calendar, label: "Takvim", id: "dates", desc: "Ozel gunleri kaydet" },
    { icon: SettingsIcon, label: "Ayarlar", id: "settings", desc: "Kisisellesttir" },
  ]

  const renderContent = () => {
    if (!user) {
      return (
        <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-16 overflow-hidden">
          {/* Main Content */}
          <div className="relative z-10 text-center max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-8 backdrop-blur-sm border border-primary/20">
              <Sparkles className="w-4 h-4" />
              <span>Ozel Gun Yaklasiyor</span>
            </div>

            {/* Title */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif mb-6 tracking-tight">
              <span className="bg-gradient-to-r from-primary via-primary to-accent/80 bg-clip-text text-transparent">
                Meyra
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-muted-foreground mb-4 max-w-lg mx-auto leading-relaxed">
              6 Ocak&apos;a ozel geri sayim
            </p>
            <p className="text-sm text-muted-foreground/70 mb-12">
              Her saniye seni yaklastiriyor...
            </p>

            {/* Countdown */}
            <div className="mb-16">
              <Countdown targetDate={targetDate} />
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={() => setIsAuthOpen(true)}
                className="rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground px-8 py-6 text-lg shadow-xl shadow-primary/30 transition-all hover:scale-105"
              >
                <Heart className="w-5 h-5 mr-2" />
                Basla
              </Button>
              <p className="text-sm text-muted-foreground">
                Giris yap veya kayit ol
              </p>
            </div>
          </div>

          {/* Bottom Gradient */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
        </section>
      )
    }

    switch (activeSection) {
      case "tasks":
        return <Tasks />
      case "gallery":
        return <Gallery />
      case "notes":
        return <Notes />
      case "chat":
        return <Chat />
      case "friends":
        return <Friends />
      case "profile":
        return <Profile />
      case "mood":
        return <MoodTracker />
      case "wishlist":
        return <Wishlist />
      case "dates":
        return <SpecialDates />
      case "settings":
        return <Settings />
      default:
        return (
          <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-16 overflow-hidden">
            {/* Main Content */}
            <div className="relative z-10 text-center max-w-3xl mx-auto">
              {/* Welcome */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-6 backdrop-blur-sm border border-primary/20">
                <Heart className="w-4 h-4" />
                <span>Hos geldin, {user.name}!</span>
              </div>

              {/* Stats Row */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <button
                  onClick={() => setActiveSection("tasks")}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors"
                >
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="font-medium">{userPoints}</span>
                  <span className="text-sm text-muted-foreground">puan</span>
                </button>
                <button
                  onClick={() => setActiveSection("tasks")}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 hover:bg-orange-500/20 transition-colors"
                >
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">{userStreak}</span>
                  <span className="text-sm text-muted-foreground">gun serisi</span>
                </button>
              </div>

              {/* Title */}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif mb-6 tracking-tight">
                <span className="bg-gradient-to-r from-primary via-primary to-accent/80 bg-clip-text text-transparent">
                  Meyra
                </span>
              </h1>

              {/* Countdown */}
              <p className="text-muted-foreground mb-8">6 Ocak&apos;a kalan sure</p>
              <div className="mb-12">
                <Countdown targetDate={targetDate} />
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
                {features.map((feature) => (
                  <button
                    key={feature.id}
                    onClick={() => setActiveSection(feature.id)}
                    className="group p-6 bg-card/60 backdrop-blur-sm rounded-2xl border border-primary/10 hover:border-primary/30 hover:bg-card/80 transition-all hover:shadow-lg hover:shadow-primary/10"
                  >
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 group-hover:from-primary/20 group-hover:to-accent/20 flex items-center justify-center transition-all">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-medium mb-1">{feature.label}</h3>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )
    }
  }

  return (
    <main className="min-h-screen relative">
      <AnimatedBackground />
      
      <Header
        onLoginClick={() => setIsAuthOpen(true)}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <div className="relative z-10 pt-16">
        {renderContent()}
      </div>

      {/* Music Player - only show when logged in */}
      {user && <MusicPlayer />}

      {/* Footer */}
      {activeSection !== "chat" && (
        <footer className="relative z-10 py-12 px-4 border-t border-primary/10 bg-card/30 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center">
                <Heart className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-serif">Meyra</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Sevgiyle yapildi
            </p>
          </div>
        </footer>
      )}
    </main>
  )
}
