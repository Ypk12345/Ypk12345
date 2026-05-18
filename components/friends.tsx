"use client"

import { useState } from "react"
import { UserPlus, X, Check, Clock, Users as UsersIcon, Sparkles, Mail, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"

export function Friends() {
  const { friends, addFriend, removeFriend, acceptFriend } = useAuth()
  const [isAdding, setIsAdding] = useState(false)
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const pendingFriends = friends.filter(f => f.status === "pending")
  const acceptedFriends = friends.filter(f => f.status === "accepted")

  const handleAddFriend = () => {
    setError("")
    setSuccess("")
    
    if (!email.trim()) {
      setError("E-posta adresi girin")
      return
    }

    if (!email.includes("@")) {
      setError("Gecerli bir e-posta adresi girin")
      return
    }

    const result = addFriend(email)
    if (result) {
      setSuccess("Arkadas istegi gonderildi!")
      setEmail("")
      setTimeout(() => {
        setSuccess("")
        setIsAdding(false)
      }, 2000)
    } else {
      setError("Bu kisi zaten arkadaslariniz arasinda")
    }
  }

  return (
    <section className="py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Sosyal</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif mb-4">Arkadaslar</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Arkadaslarini ekle ve baglantida kal
          </p>
        </div>

        {/* Add Friend Button */}
        {!isAdding && (
          <div className="flex justify-center mb-8">
            <Button
              onClick={() => setIsAdding(true)}
              className="rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground px-6 shadow-lg shadow-primary/20"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              Arkadas Ekle
            </Button>
          </div>
        )}

        {/* Add Friend Form */}
        {isAdding && (
          <div className="max-w-md mx-auto mb-10">
            <div className="bg-card rounded-2xl border border-primary/10 p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-lg">Arkadas Ekle</h3>
                <button
                  onClick={() => {
                    setIsAdding(false)
                    setEmail("")
                    setError("")
                    setSuccess("")
                  }}
                  className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <div className="relative mb-4">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Arkadas e-posta adresi"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddFriend()}
                  className="pl-12 h-12 rounded-xl bg-muted/50 border-primary/10 focus:border-primary"
                />
              </div>

              {error && (
                <p className="text-destructive text-sm mb-4 text-center">{error}</p>
              )}

              {success && (
                <p className="text-green-600 text-sm mb-4 text-center">{success}</p>
              )}

              <Button
                onClick={handleAddFriend}
                className="w-full rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground"
              >
                <UserPlus className="w-5 h-5 mr-2" />
                Istek Gonder
              </Button>
            </div>
          </div>
        )}

        {/* Pending Friends */}
        {pendingFriends.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <h3 className="font-serif text-lg">Bekleyen Istekler</h3>
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
                {pendingFriends.length}
              </span>
            </div>

            <div className="grid gap-3">
              {pendingFriends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-4 bg-card rounded-xl border border-primary/10 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <span className="text-lg font-serif text-primary">
                        {friend.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{friend.name}</p>
                      <p className="text-sm text-muted-foreground">{friend.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => acceptFriend(friend.id)}
                      size="sm"
                      className="rounded-lg bg-green-500 hover:bg-green-600 text-white"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => removeFriend(friend.id)}
                      size="sm"
                      variant="outline"
                      className="rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accepted Friends */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <UsersIcon className="w-5 h-5 text-muted-foreground" />
            <h3 className="font-serif text-lg">Arkadaslarim</h3>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
              {acceptedFriends.length}
            </span>
          </div>

          {acceptedFriends.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {acceptedFriends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-4 bg-card rounded-xl border border-primary/10 shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center shadow-md">
                      <span className="text-lg font-serif text-primary-foreground">
                        {friend.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{friend.name}</p>
                      <p className="text-sm text-muted-foreground">{friend.email}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFriend(friend.id)}
                    className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-destructive/60 hover:text-destructive transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center bg-card/50 rounded-2xl border border-primary/10">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <UsersIcon className="w-10 h-10 text-primary/50" />
              </div>
              <h3 className="font-serif text-lg mb-2">Henuz arkadas yok</h3>
              <p className="text-muted-foreground text-sm">
                Arkadaslarini ekleyerek baslayabilirsin
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
