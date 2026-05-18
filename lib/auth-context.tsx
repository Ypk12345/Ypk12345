"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  bio?: string
  createdAt: string
}

export interface FriendRequest {
  id: string
  fromUserId: string
  fromUserName: string
  fromUserEmail: string
  toUserId: string
  toUserEmail: string
  status: "pending" | "accepted" | "rejected"
  createdAt: string
}

export interface Friend {
  id: string
  name: string
  email: string
  oderId?: string
  avatar?: string
  status: "pending" | "accepted"
  isIncoming?: boolean
}

export interface Note {
  id: string
  title: string
  content: string
  color: string
  createdAt: string
  updatedAt: string
}

export interface DirectMessage {
  id: string
  senderId: string
  senderName: string
  receiverId: string
  receiverName: string
  content: string
  timestamp: string
  read: boolean
}

export interface Message {
  id: string
  senderId: string
  senderName: string
  content: string
  timestamp: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void
  updateProfile: (updates: Partial<User>) => void
  friends: Friend[]
  friendRequests: FriendRequest[]
  incomingRequests: FriendRequest[]
  addFriend: (email: string) => boolean
  removeFriend: (id: string) => void
  acceptFriend: (id: string) => void
  rejectFriend: (id: string) => void
  notes: Note[]
  addNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => void
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void
  messages: Message[]
  sendMessage: (content: string) => void
  directMessages: DirectMessage[]
  sendDirectMessage: (friendId: string, content: string) => void
  getConversation: (friendId: string) => DirectMessage[]
  markAsRead: (friendId: string) => void
  getUnreadCount: (friendId: string) => number
  galleryImages: GalleryImage[]
  addGalleryImage: (url: string, name: string) => void
  removeGalleryImage: (id: string) => void
}

export interface GalleryImage {
  id: string
  url: string
  name: string
  addedAt: string
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [friends, setFriends] = useState<Friend[]>([])
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([])
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([])

  useEffect(() => {
    const savedUser = localStorage.getItem("meyra_user")
    const savedFriends = localStorage.getItem("meyra_friends")
    const savedFriendRequests = localStorage.getItem("meyra_friend_requests")
    const savedNotes = localStorage.getItem("meyra_notes")
    const savedMessages = localStorage.getItem("meyra_messages")
    const savedDirectMessages = localStorage.getItem("meyra_direct_messages")
    const savedGallery = localStorage.getItem("meyra_gallery")

    if (savedUser) setUser(JSON.parse(savedUser))
    if (savedFriends) setFriends(JSON.parse(savedFriends))
    if (savedFriendRequests) setFriendRequests(JSON.parse(savedFriendRequests))
    if (savedNotes) setNotes(JSON.parse(savedNotes))
    if (savedMessages) setMessages(JSON.parse(savedMessages))
    if (savedDirectMessages) setDirectMessages(JSON.parse(savedDirectMessages))
    if (savedGallery) setGalleryImages(JSON.parse(savedGallery))

    setIsLoading(false)
  }, [])

  useEffect(() => {
    if (user) localStorage.setItem("meyra_user", JSON.stringify(user))
    else localStorage.removeItem("meyra_user")
  }, [user])

  useEffect(() => {
    localStorage.setItem("meyra_friends", JSON.stringify(friends))
  }, [friends])

  useEffect(() => {
    localStorage.setItem("meyra_friend_requests", JSON.stringify(friendRequests))
  }, [friendRequests])

  useEffect(() => {
    localStorage.setItem("meyra_notes", JSON.stringify(notes))
  }, [notes])

  useEffect(() => {
    localStorage.setItem("meyra_messages", JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    localStorage.setItem("meyra_direct_messages", JSON.stringify(directMessages))
  }, [directMessages])

  useEffect(() => {
    localStorage.getItem("meyra_gallery") 
    localStorage.setItem("meyra_gallery", JSON.stringify(galleryImages))
  }, [galleryImages])

  // Gelen arkadaslik isteklerini filtrele
  const incomingRequests = friendRequests.filter(
    req => req.toUserEmail === user?.email && req.status === "pending"
  )

  const login = async (email: string, password: string): Promise<boolean> => {
    const users = JSON.parse(localStorage.getItem("meyra_users") || "[]")
    const foundUser = users.find((u: User & { password: string }) => 
      u.email === email && u.password === password
    )
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser
      setUser(userWithoutPassword)
      
      // Kullaniciya ait friend listesini yukle
      const allFriends = JSON.parse(localStorage.getItem("meyra_all_friends") || "{}")
      setFriends(allFriends[foundUser.id] || [])
      
      // Tum friend requestleri yukle
      const allRequests = JSON.parse(localStorage.getItem("meyra_friend_requests") || "[]")
      setFriendRequests(allRequests)
      
      // Kullaniciya ait DM'leri yukle
      const allDMs = JSON.parse(localStorage.getItem("meyra_all_direct_messages") || "{}")
      setDirectMessages(allDMs[foundUser.id] || [])
      
      return true
    }
    return false
  }

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    const users = JSON.parse(localStorage.getItem("meyra_users") || "[]")
    
    if (users.some((u: User) => u.email === email)) {
      return false
    }

    const newUser: User & { password: string } = {
      id: Date.now().toString(),
      email,
      password,
      name,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    localStorage.setItem("meyra_users", JSON.stringify(users))

    const { password: _, ...userWithoutPassword } = newUser
    setUser(userWithoutPassword)
    return true
  }

  const logout = () => {
    // Cikis yapmadan once verileri kaydet
    if (user) {
      const allFriends = JSON.parse(localStorage.getItem("meyra_all_friends") || "{}")
      allFriends[user.id] = friends
      localStorage.setItem("meyra_all_friends", JSON.stringify(allFriends))
      
      const allDMs = JSON.parse(localStorage.getItem("meyra_all_direct_messages") || "{}")
      allDMs[user.id] = directMessages
      localStorage.setItem("meyra_all_direct_messages", JSON.stringify(allDMs))
    }
    
    setUser(null)
    setFriends([])
    setNotes([])
    setMessages([])
    setDirectMessages([])
  }

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates }
      setUser(updatedUser)

      const users = JSON.parse(localStorage.getItem("meyra_users") || "[]")
      const index = users.findIndex((u: User) => u.id === user.id)
      if (index !== -1) {
        users[index] = { ...users[index], ...updates }
        localStorage.setItem("meyra_users", JSON.stringify(users))
      }
    }
  }

  const addFriend = (email: string): boolean => {
    if (!user) return false
    if (friends.some(f => f.email === email)) return false
    if (user.email === email) return false
    
    // Hedef kullanicinin var olup olmadigini kontrol et
    const users = JSON.parse(localStorage.getItem("meyra_users") || "[]")
    const targetUser = users.find((u: User) => u.email === email)
    
    // Yeni arkadaslik istegi olustur
    const newRequest: FriendRequest = {
      id: Date.now().toString(),
      fromUserId: user.id,
      fromUserName: user.name,
      fromUserEmail: user.email,
      toUserId: targetUser?.id || "",
      toUserEmail: email,
      status: "pending",
      createdAt: new Date().toISOString(),
    }
    
    // Istegi kaydet
    const allRequests = [...friendRequests, newRequest]
    setFriendRequests(allRequests)
    localStorage.setItem("meyra_friend_requests", JSON.stringify(allRequests))
    
    // Gonderen icin pending friend olarak ekle
    const newFriend: Friend = {
      id: newRequest.id,
      name: targetUser?.name || email.split("@")[0],
      email,
      oderId: targetUser?.id,
      status: "pending",
      isIncoming: false,
    }
    
    const updatedFriends = [...friends, newFriend]
    setFriends(updatedFriends)
    
    // Gonderen kullanicinin friend listesini kaydet
    const allFriends = JSON.parse(localStorage.getItem("meyra_all_friends") || "{}")
    allFriends[user.id] = updatedFriends
    localStorage.setItem("meyra_all_friends", JSON.stringify(allFriends))
    
    // Hedef kullanici varsa, onun icin de incoming request olarak ekle
    if (targetUser) {
      const targetFriends = allFriends[targetUser.id] || []
      const incomingFriend: Friend = {
        id: newRequest.id,
        name: user.name,
        email: user.email,
        oderId: user.id,
        status: "pending",
        isIncoming: true,
      }
      allFriends[targetUser.id] = [...targetFriends, incomingFriend]
      localStorage.setItem("meyra_all_friends", JSON.stringify(allFriends))
    }
    
    return true
  }

  const removeFriend = (id: string) => {
    const friendToRemove = friends.find(f => f.id === id)
    if (!friendToRemove || !user) return
    
    // Kendi listenden sil
    const updatedFriends = friends.filter(f => f.id !== id)
    setFriends(updatedFriends)
    
    // Kaydet
    const allFriends = JSON.parse(localStorage.getItem("meyra_all_friends") || "{}")
    allFriends[user.id] = updatedFriends
    
    // Karsi tarafin listesinden de sil
    if (friendToRemove.oderId) {
      const otherFriends = allFriends[friendToRemove.oderId] || []
      allFriends[friendToRemove.oderId] = otherFriends.filter((f: Friend) => f.oderId !== user.id)
    }
    
    localStorage.setItem("meyra_all_friends", JSON.stringify(allFriends))
    
    // Friend request'i de sil
    const updatedRequests = friendRequests.filter(r => r.id !== id)
    setFriendRequests(updatedRequests)
    localStorage.setItem("meyra_friend_requests", JSON.stringify(updatedRequests))
  }

  const acceptFriend = (id: string) => {
    if (!user) return
    
    // Friend'i accepted olarak guncelle
    const updatedFriends = friends.map(f => 
      f.id === id ? { ...f, status: "accepted" as const } : f
    )
    setFriends(updatedFriends)
    
    // Kaydet
    const allFriends = JSON.parse(localStorage.getItem("meyra_all_friends") || "{}")
    allFriends[user.id] = updatedFriends
    
    // Karsi tarafi da guncelle
    const acceptedFriend = friends.find(f => f.id === id)
    if (acceptedFriend?.oderId) {
      const otherFriends = allFriends[acceptedFriend.oderId] || []
      allFriends[acceptedFriend.oderId] = otherFriends.map((f: Friend) => 
        f.oderId === user.id ? { ...f, status: "accepted" as const } : f
      )
    }
    
    localStorage.setItem("meyra_all_friends", JSON.stringify(allFriends))
    
    // Friend request durumunu guncelle
    const updatedRequests = friendRequests.map(r => 
      r.id === id ? { ...r, status: "accepted" as const } : r
    )
    setFriendRequests(updatedRequests)
    localStorage.setItem("meyra_friend_requests", JSON.stringify(updatedRequests))
  }

  const rejectFriend = (id: string) => {
    removeFriend(id)
  }

  const addNote = (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => {
    const newNote: Note = {
      ...note,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setNotes([newNote, ...notes])
  }

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(notes.map(n => 
      n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
    ))
  }

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id))
  }

  const sendMessage = (content: string) => {
    if (!user) return
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: user.id,
      senderName: user.name,
      content,
      timestamp: new Date().toISOString(),
    }
    setMessages([...messages, newMessage])
  }

  // Ozel mesaj gonder
  const sendDirectMessage = (friendId: string, content: string) => {
    if (!user) return
    
    const friend = friends.find(f => f.id === friendId || f.oderId === friendId)
    if (!friend) return
    
    const newMessage: DirectMessage = {
      id: Date.now().toString(),
      senderId: user.id,
      senderName: user.name,
      receiverId: friend.oderId || friendId,
      receiverName: friend.name,
      content,
      timestamp: new Date().toISOString(),
      read: false,
    }
    
    const updatedDMs = [...directMessages, newMessage]
    setDirectMessages(updatedDMs)
    
    // Kendi DM'lerini kaydet
    const allDMs = JSON.parse(localStorage.getItem("meyra_all_direct_messages") || "{}")
    allDMs[user.id] = updatedDMs
    
    // Karsi tarafin DM'lerine de ekle
    const receiverId = friend.oderId || friendId
    const receiverDMs = allDMs[receiverId] || []
    allDMs[receiverId] = [...receiverDMs, newMessage]
    
    localStorage.setItem("meyra_all_direct_messages", JSON.stringify(allDMs))
  }

  // Bir arkadasla olan konusmayi getir
  const getConversation = (friendId: string): DirectMessage[] => {
    if (!user) return []
    
    const friend = friends.find(f => f.id === friendId || f.oderId === friendId)
    const otherUserId = friend?.oderId || friendId
    
    return directMessages.filter(msg => 
      (msg.senderId === user.id && msg.receiverId === otherUserId) ||
      (msg.senderId === otherUserId && msg.receiverId === user.id)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  }

  // Mesajlari okundu olarak isaretle
  const markAsRead = (friendId: string) => {
    if (!user) return
    
    const friend = friends.find(f => f.id === friendId || f.oderId === friendId)
    const otherUserId = friend?.oderId || friendId
    
    const updatedDMs = directMessages.map(msg => 
      msg.senderId === otherUserId && msg.receiverId === user.id && !msg.read
        ? { ...msg, read: true }
        : msg
    )
    
    setDirectMessages(updatedDMs)
    
    const allDMs = JSON.parse(localStorage.getItem("meyra_all_direct_messages") || "{}")
    allDMs[user.id] = updatedDMs
    localStorage.setItem("meyra_all_direct_messages", JSON.stringify(allDMs))
  }

  // Okunmamis mesaj sayisini getir
  const getUnreadCount = (friendId: string): number => {
    if (!user) return 0
    
    const friend = friends.find(f => f.id === friendId || f.oderId === friendId)
    const otherUserId = friend?.oderId || friendId
    
    return directMessages.filter(msg => 
      msg.senderId === otherUserId && msg.receiverId === user.id && !msg.read
    ).length
  }

  const addGalleryImage = (url: string, name: string) => {
    const newImage: GalleryImage = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      url,
      name,
      addedAt: new Date().toISOString(),
    }
    setGalleryImages([...galleryImages, newImage])
  }

  const removeGalleryImage = (id: string) => {
    setGalleryImages(galleryImages.filter(img => img.id !== id))
  }

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      login,
      register,
      logout,
      updateProfile,
      friends,
      friendRequests,
      incomingRequests,
      addFriend,
      removeFriend,
      acceptFriend,
      rejectFriend,
      notes,
      addNote,
      updateNote,
      deleteNote,
      messages,
      sendMessage,
      directMessages,
      sendDirectMessage,
      getConversation,
      markAsRead,
      getUnreadCount,
      galleryImages,
      addGalleryImage,
      removeGalleryImage,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
