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

export interface Friend {
  id: string
  name: string
  email: string
  avatar?: string
  status: "pending" | "accepted"
}

export interface Note {
  id: string
  title: string
  content: string
  color: string
  createdAt: string
  updatedAt: string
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
  addFriend: (email: string) => boolean
  removeFriend: (id: string) => void
  acceptFriend: (id: string) => void
  notes: Note[]
  addNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => void
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void
  messages: Message[]
  sendMessage: (content: string) => void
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
  const [notes, setNotes] = useState<Note[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([])

  useEffect(() => {
    const savedUser = localStorage.getItem("meyra_user")
    const savedFriends = localStorage.getItem("meyra_friends")
    const savedNotes = localStorage.getItem("meyra_notes")
    const savedMessages = localStorage.getItem("meyra_messages")
    const savedGallery = localStorage.getItem("meyra_gallery")

    if (savedUser) setUser(JSON.parse(savedUser))
    if (savedFriends) setFriends(JSON.parse(savedFriends))
    if (savedNotes) setNotes(JSON.parse(savedNotes))
    if (savedMessages) setMessages(JSON.parse(savedMessages))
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
    localStorage.setItem("meyra_notes", JSON.stringify(notes))
  }, [notes])

  useEffect(() => {
    localStorage.setItem("meyra_messages", JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    localStorage.setItem("meyra_gallery", JSON.stringify(galleryImages))
  }, [galleryImages])

  const login = async (email: string, password: string): Promise<boolean> => {
    const users = JSON.parse(localStorage.getItem("meyra_users") || "[]")
    const foundUser = users.find((u: User & { password: string }) => 
      u.email === email && u.password === password
    )
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser
      setUser(userWithoutPassword)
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
    setUser(null)
    setFriends([])
    setNotes([])
    setMessages([])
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
    if (friends.some(f => f.email === email)) return false
    if (user?.email === email) return false

    const newFriend: Friend = {
      id: Date.now().toString(),
      name: email.split("@")[0],
      email,
      status: "pending",
    }
    setFriends([...friends, newFriend])
    return true
  }

  const removeFriend = (id: string) => {
    setFriends(friends.filter(f => f.id !== id))
  }

  const acceptFriend = (id: string) => {
    setFriends(friends.map(f => 
      f.id === id ? { ...f, status: "accepted" as const } : f
    ))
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
      addFriend,
      removeFriend,
      acceptFriend,
      notes,
      addNote,
      updateNote,
      deleteNote,
      messages,
      sendMessage,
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
