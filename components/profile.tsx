"use client"

import { useState } from "react"
import { User, Mail, Edit3, Check, X, Camera, Sparkles, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"

export function Profile() {
  const { user, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(user?.name || "")
  const [bio, setBio] = useState(user?.bio || "")

  if (!user) return null

  const handleSave = () => {
    updateProfile({ name, bio })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setName(user.name)
    setBio(user.bio || "")
    setIsEditing(false)
  }

  return (
    <section className="py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Hesabim</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif mb-4">Profil</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Hesap bilgilerini goruntule ve duzenle
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-card rounded-3xl border border-primary/10 shadow-xl overflow-hidden">
          {/* Cover */}
          <div className="h-32 bg-gradient-to-br from-primary via-primary/80 to-accent/60 relative">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
          </div>

          {/* Avatar */}
          <div className="relative px-6 -mt-16">
            <div className="w-32 h-32 rounded-2xl bg-card border-4 border-card shadow-xl flex items-center justify-center overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <span className="text-5xl font-serif text-primary">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 pt-4">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">Ad</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 rounded-xl bg-muted/50 border-primary/10 focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">Hakkimda</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Kendin hakkinda bir seyler yaz..."
                    className="w-full h-24 p-3 bg-muted/50 border border-primary/10 focus:border-primary rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleSave}
                    className="flex-1 rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Kaydet
                  </Button>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="flex-1 rounded-xl border-primary/20"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Iptal
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-serif mb-1">{user.name}</h3>
                    {user.bio && (
                      <p className="text-muted-foreground">{user.bio}</p>
                    )}
                  </div>
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-primary/20 hover:bg-primary/5"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Duzenle
                  </Button>
                </div>

                <div className="space-y-3 pt-4 border-t border-primary/10">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground/70">E-posta</p>
                      <p className="text-foreground">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground/70">Katilim Tarihi</p>
                      <p className="text-foreground">
                        {new Date(user.createdAt).toLocaleDateString("tr-TR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
