"use client"

import { useState } from "react"
import { X, Mail, Lock, User, Heart, Eye, EyeOff, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const { login, register } = useAuth()

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      if (mode === "login") {
        const success = await login(email, password)
        if (success) {
          onClose()
          resetForm()
        } else {
          setError("E-posta veya sifre yanlis")
        }
      } else {
        if (!name.trim()) {
          setError("Lutfen adinizi girin")
          setIsLoading(false)
          return
        }
        const success = await register(email, password, name)
        if (success) {
          onClose()
          resetForm()
        } else {
          setError("Bu e-posta zaten kayitli")
        }
      }
    } catch {
      setError("Bir hata olustu")
    }
    
    setIsLoading(false)
  }

  const resetForm = () => {
    setEmail("")
    setPassword("")
    setName("")
    setError("")
  }

  const switchMode = () => {
    setMode(mode === "login" ? "register" : "login")
    setError("")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-foreground/30 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md mx-4 bg-card rounded-3xl shadow-2xl border border-primary/20 overflow-hidden">
        {/* Decorative Header */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent" />
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted/80 transition-colors z-10"
        >
          <X className="w-5 h-5 text-muted-foreground" />
        </button>

        <div className="relative p-8 pt-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center shadow-lg shadow-primary/30">
                <Heart className="w-10 h-10 text-primary-foreground" />
              </div>
              <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-accent" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-serif text-center mb-2">
            {mode === "login" ? "Hos Geldin" : "Aramiza Katil"}
          </h2>
          <p className="text-muted-foreground text-center mb-8 text-sm">
            {mode === "login" 
              ? "Hesabina giris yap" 
              : "Yeni bir hesap olustur"}
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Adiniz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-12 h-12 rounded-xl bg-muted/50 border-primary/20 focus:border-primary focus:ring-primary/20"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="email"
                placeholder="E-posta adresi"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-12 h-12 rounded-xl bg-muted/50 border-primary/20 focus:border-primary focus:ring-primary/20"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Sifre"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="pl-12 pr-12 h-12 rounded-xl bg-muted/50 border-primary/20 focus:border-primary focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm text-center">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-medium shadow-lg shadow-primary/30 transition-all"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                mode === "login" ? "Giris Yap" : "Kayit Ol"
              )}
            </Button>
          </form>

          {/* Switch Mode */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {mode === "login" ? "Hesabin yok mu?" : "Zaten hesabin var mi?"}{" "}
              <button
                type="button"
                onClick={switchMode}
                className="text-primary hover:underline font-medium"
              >
                {mode === "login" ? "Kayit ol" : "Giris yap"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
