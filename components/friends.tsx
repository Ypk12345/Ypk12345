"use client"

import { useState, useRef, useEffect } from "react"
import { UserPlus, X, Check, Clock, Users as UsersIcon, Sparkles, Mail, Trash2, MessageCircle, Send, ArrowLeft, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"

export function Friends() {
  const { 
    user,
    friends, 
    addFriend, 
    removeFriend, 
    acceptFriend, 
    rejectFriend,
    sendDirectMessage,
    getConversation,
    markAsRead,
    getUnreadCount
  } = useAuth()
  
  const [isAdding, setIsAdding] = useState(false)
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null)
  const [messageInput, setMessageInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Gelen istekler (isIncoming: true ve status: pending)
  const incomingRequests = friends.filter(f => f.status === "pending" && f.isIncoming)
  // Gonderilen istekler (isIncoming: false ve status: pending)
  const outgoingRequests = friends.filter(f => f.status === "pending" && !f.isIncoming)
  // Kabul edilmis arkadaslar
  const acceptedFriends = friends.filter(f => f.status === "accepted")

  // Secili arkadasla konusma
  const conversation = selectedFriend ? getConversation(selectedFriend) : []

  // Mesajlari en alta kaydir
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [conversation])

  // Sohbet acildiginda mesajlari okundu olarak isaretle
  useEffect(() => {
    if (selectedFriend) {
      markAsRead(selectedFriend)
    }
  }, [selectedFriend, markAsRead])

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
      setError("Bu kisi zaten arkadaslariniz arasinda veya kendi e-postaniz")
    }
  }

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedFriend) return
    
    sendDirectMessage(selectedFriend, messageInput.trim())
    setMessageInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Toplam okunmamis mesaj sayisi
  const totalUnread = acceptedFriends.reduce((sum, friend) => sum + getUnreadCount(friend.id), 0)

  // Eger bir arkadas seciliyse sohbet ekranini goster
  if (selectedFriend) {
    const friend = friends.find(f => f.id === selectedFriend || f.oderId === selectedFriend)
    
    return (
      <section className="py-8 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Chat Header */}
          <div className="flex items-center gap-4 mb-6 p-4 bg-card rounded-2xl border border-primary/10 shadow-sm">
            <button
              onClick={() => setSelectedFriend(null)}
              className="p-2 hover:bg-muted rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center shadow-md">
              <span className="text-lg font-serif text-primary-foreground">
                {friend?.name.charAt(0).toUpperCase()}
              </span>
            </div>
            
            <div className="flex-1">
              <h3 className="font-serif text-lg">{friend?.name}</h3>
              <p className="text-sm text-muted-foreground">{friend?.email}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="bg-card rounded-2xl border border-primary/10 shadow-sm overflow-hidden">
            <div className="h-[400px] overflow-y-auto p-4 space-y-4">
              {conversation.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                    <MessageCircle className="w-8 h-8 text-primary/50" />
                  </div>
                  <p className="text-muted-foreground">Henuz mesaj yok</p>
                  <p className="text-sm text-muted-foreground/70">Sohbete baslamak icin bir mesaj gonder</p>
                </div>
              ) : (
                conversation.map((msg) => {
                  const isMe = msg.senderId === user?.id
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex",
                        isMe ? "justify-end" : "justify-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[70%] rounded-2xl px-4 py-3 shadow-sm",
                          isMe
                            ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-br-md"
                            : "bg-muted rounded-bl-md"
                        )}
                      >
                        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        <p className={cn(
                          "text-xs mt-1",
                          isMe ? "text-primary-foreground/70" : "text-muted-foreground"
                        )}>
                          {new Date(msg.timestamp).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-primary/10 bg-muted/30">
              <div className="flex items-center gap-3">
                <Textarea
                  placeholder="Mesajini yaz..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  className="flex-1 min-h-[44px] max-h-24 rounded-xl bg-background border-primary/10 focus:border-primary resize-none"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className="h-11 px-4 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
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

        {/* Incoming Friend Requests */}
        {incomingRequests.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-primary animate-pulse" />
              <h3 className="font-serif text-lg">Gelen Istekler</h3>
              <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                {incomingRequests.length}
              </span>
            </div>

            <div className="grid gap-3">
              {incomingRequests.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl border border-primary/20 shadow-sm animate-pulse-slow"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
                      <span className="text-lg font-serif text-primary">
                        {friend.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{friend.name}</p>
                      <p className="text-sm text-muted-foreground">{friend.email}</p>
                      <p className="text-xs text-primary">Sana arkadas istegi gonderdi</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => acceptFriend(friend.id)}
                      size="sm"
                      className="rounded-lg bg-green-500 hover:bg-green-600 text-white"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Kabul Et
                    </Button>
                    <Button
                      onClick={() => rejectFriend(friend.id)}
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

        {/* Outgoing Pending Requests */}
        {outgoingRequests.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <h3 className="font-serif text-lg">Gonderilen Istekler</h3>
              <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
                {outgoingRequests.length}
              </span>
            </div>

            <div className="grid gap-3">
              {outgoingRequests.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-4 bg-card rounded-xl border border-primary/10 shadow-sm opacity-70"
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
                      <p className="text-xs text-muted-foreground">Yanit bekleniyor...</p>
                    </div>
                  </div>

                  <Button
                    onClick={() => removeFriend(friend.id)}
                    size="sm"
                    variant="outline"
                    className="rounded-lg border-muted-foreground/30 text-muted-foreground hover:bg-muted"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Iptal
                  </Button>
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
            {totalUnread > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs animate-pulse">
                {totalUnread} yeni mesaj
              </span>
            )}
          </div>

          {acceptedFriends.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {acceptedFriends.map((friend) => {
                const unreadCount = getUnreadCount(friend.id)
                
                return (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between p-4 bg-card rounded-xl border border-primary/10 shadow-sm hover:shadow-md transition-shadow group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent/60 flex items-center justify-center shadow-md">
                          <span className="text-lg font-serif text-primary-foreground">
                            {friend.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        {unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center animate-pulse">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{friend.name}</p>
                        <p className="text-sm text-muted-foreground">{friend.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => setSelectedFriend(friend.id)}
                        size="sm"
                        className="rounded-lg bg-primary/10 hover:bg-primary/20 text-primary"
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Mesaj
                      </Button>
                      <button
                        onClick={() => removeFriend(friend.id)}
                        className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-destructive/60 hover:text-destructive transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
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
