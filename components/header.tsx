"use client"

import { useState } from "react"
import { Menu, X, User, LogOut, Heart, Camera, Home, BookOpen, MessageCircle, Users, Settings, Sun, Moon, Music, Smile, Star, Calendar, Target, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { useTheme } from "@/lib/theme-context"

interface HeaderProps {
  onLoginClick: () => void
  activeSection: string
  onSectionChange: (section: string) => void
}

export function Header({ onLoginClick, activeSection, onSectionChange }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const navItems = [
    { label: "Ana Sayfa", id: "home", icon: Home },
    { label: "Gorevler", id: "tasks", icon: Target },
    { label: "Galeri", id: "gallery", icon: Camera },
    { label: "Notlar", id: "notes", icon: BookOpen },
    { label: "Sohbet", id: "chat", icon: MessageCircle },
    { label: "Arkadaslar", id: "friends", icon: Users },
    { label: "Ruh Hali", id: "mood", icon: Smile },
    { label: "Dilekler", id: "wishlist", icon: Star },
    { label: "Takvim", id: "dates", icon: Calendar },
    { label: "Ayarlar", id: "settings", icon: Settings },
  ]

  const handleNavClick = (id: string) => {
    onSectionChange(id)
    setIsMenuOpen(false)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-card/70 backdrop-blur-xl border-b border-primary/10">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button 
            onClick={() => handleNavClick("home")} 
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-serif tracking-wide">Meyra</span>
          </button>

          {/* Desktop Nav */}
          {user && (
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all ${
                    activeSection === item.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* Auth Button & Theme Toggle */}
          <div className="hidden md:flex items-center gap-3">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-xl hover:bg-muted"
            >
              {theme === "light" ? (
                <Moon className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-400" />
              )}
            </Button>

            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleNavClick("profile")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                    activeSection === "profile"
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 hover:bg-primary/20"
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{user.name}</span>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button
                onClick={onLoginClick}
                className="rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground px-6 shadow-lg shadow-primary/20"
              >
                Giris Yap
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-xl hover:bg-muted"
            >
              {theme === "light" ? (
                <Moon className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-400" />
              )}
            </Button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 hover:bg-muted rounded-xl transition-colors"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-primary/10">
            <nav className="flex flex-col gap-1">
              {user ? (
                <>
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                        activeSection === item.id
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted"
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                  <div className="mt-2 pt-2 border-t border-primary/10">
                    <button
                      onClick={() => handleNavClick("profile")}
                      className="flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-muted"
                    >
                      <Settings className="w-5 h-5 text-primary" />
                      <span>Profil</span>
                    </button>
                    <button
                      onClick={() => {
                        logout()
                        setIsMenuOpen(false)
                      }}
                      className="flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-muted text-muted-foreground"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Cikis Yap</span>
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={() => {
                    onLoginClick()
                    setIsMenuOpen(false)
                  }}
                  className="flex items-center gap-3 px-4 py-3 w-full rounded-xl bg-primary text-primary-foreground"
                >
                  <User className="w-5 h-5" />
                  <span>Giris Yap</span>
                </button>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
