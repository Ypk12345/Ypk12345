"use client"

import { useState } from "react"
import { Plus, Trash2, Edit3, X, Sparkles, StickyNote, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth, Note } from "@/lib/auth-context"

const noteColors = [
  { name: "Pembe", value: "bg-pink-100 border-pink-200" },
  { name: "Mor", value: "bg-purple-100 border-purple-200" },
  { name: "Mavi", value: "bg-blue-100 border-blue-200" },
  { name: "Yesil", value: "bg-green-100 border-green-200" },
  { name: "Sari", value: "bg-yellow-100 border-yellow-200" },
  { name: "Turuncu", value: "bg-orange-100 border-orange-200" },
]

export function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useAuth()
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [selectedColor, setSelectedColor] = useState(noteColors[0].value)

  const handleSubmit = () => {
    if (title.trim() || content.trim()) {
      if (editingId) {
        updateNote(editingId, { title, content, color: selectedColor })
        setEditingId(null)
      } else {
        addNote({ title, content, color: selectedColor })
      }
      resetForm()
    }
  }

  const handleEdit = (note: Note) => {
    setEditingId(note.id)
    setTitle(note.title)
    setContent(note.content)
    setSelectedColor(note.color)
    setIsAdding(true)
  }

  const resetForm = () => {
    setTitle("")
    setContent("")
    setSelectedColor(noteColors[0].value)
    setIsAdding(false)
    setEditingId(null)
  }

  return (
    <section className="py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Defterim</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif mb-4">Notlar</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Fikirlerini, anilirini ve onemli seyleri yaz
          </p>
        </div>

        {/* Add Note Button */}
        {!isAdding && (
          <div className="flex justify-center mb-8">
            <Button
              onClick={() => setIsAdding(true)}
              className="rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground px-6 shadow-lg shadow-primary/20"
            >
              <Plus className="w-5 h-5 mr-2" />
              Yeni Not
            </Button>
          </div>
        )}

        {/* Add/Edit Note Form */}
        {isAdding && (
          <div className="max-w-xl mx-auto mb-10">
            <div className={`rounded-2xl border-2 p-6 shadow-lg ${selectedColor}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-lg text-foreground">
                  {editingId ? "Notu Duzenle" : "Yeni Not"}
                </h3>
                <button
                  onClick={resetForm}
                  className="p-2 hover:bg-foreground/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-foreground/60" />
                </button>
              </div>

              <Input
                placeholder="Baslik..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mb-3 bg-white/50 border-foreground/10 focus:border-primary rounded-xl h-11 text-foreground placeholder:text-foreground/50"
              />

              <textarea
                placeholder="Notunu yaz..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-32 p-3 bg-white/50 border border-foreground/10 focus:border-primary rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-foreground placeholder:text-foreground/50"
              />

              {/* Color Picker */}
              <div className="flex items-center gap-2 mt-4 mb-4">
                <span className="text-sm text-foreground/60">Renk:</span>
                <div className="flex gap-2">
                  {noteColors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setSelectedColor(color.value)}
                      className={`w-7 h-7 rounded-full border-2 transition-all ${color.value} ${
                        selectedColor === color.value
                          ? "ring-2 ring-primary ring-offset-2"
                          : "hover:scale-110"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <Button
                onClick={handleSubmit}
                className="w-full rounded-xl bg-foreground/80 hover:bg-foreground text-background"
              >
                <Check className="w-5 h-5 mr-2" />
                {editingId ? "Kaydet" : "Ekle"}
              </Button>
            </div>
          </div>
        )}

        {/* Notes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => (
            <div
              key={note.id}
              className={`rounded-2xl border-2 p-5 shadow-md hover:shadow-lg transition-all group ${note.color}`}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-serif text-lg text-foreground line-clamp-1">
                  {note.title || "Baslıksız Not"}
                </h3>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(note)}
                    className="p-1.5 hover:bg-foreground/10 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4 text-foreground/60" />
                  </button>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="p-1.5 hover:bg-destructive/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-destructive/60" />
                  </button>
                </div>
              </div>
              <p className="text-foreground/70 text-sm whitespace-pre-wrap line-clamp-4">
                {note.content}
              </p>
              <div className="mt-4 pt-3 border-t border-foreground/10">
                <p className="text-xs text-foreground/40">
                  {new Date(note.updatedAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          ))}

          {/* Empty State */}
          {notes.length === 0 && !isAdding && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <StickyNote className="w-10 h-10 text-primary/50" />
              </div>
              <h3 className="font-serif text-lg mb-2">Henuz not yok</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Ilk notunu olusturarak basla
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
