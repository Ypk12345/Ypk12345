"use client"

import { useState, useRef } from "react"
import { Plus, X, Image as ImageIcon, Sparkles, ZoomIn, Heart } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export function Gallery() {
  const { galleryImages, addGalleryImage, removeGalleryImage } = useAuth()
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader()
        reader.onload = (event) => {
          addGalleryImage(event.target?.result as string, file.name)
        }
        reader.readAsDataURL(file)
      })
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <section className="py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Anilar</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif mb-4">Galeri</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            En guzel anlarini buraya ekle ve hatirla
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {/* Add Image Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square rounded-2xl border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5 hover:from-primary/10 hover:to-accent/10 hover:border-primary/50 transition-all flex flex-col items-center justify-center gap-3 group"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
              <Plus className="w-7 h-7 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
              Resim Ekle
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleAddImage}
            className="hidden"
          />

          {/* Images */}
          {galleryImages.map((image) => (
            <div
              key={image.id}
              className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-all"
              onClick={() => setSelectedImage(image.url)}
            >
              <img
                src={image.url}
                alt={image.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {/* Overlay Actions */}
              <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-10 h-10 rounded-full bg-card/90 flex items-center justify-center">
                  <ZoomIn className="w-5 h-5 text-foreground" />
                </div>
              </div>

              {/* Delete Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  removeGalleryImage(image.id)
                }}
                className="absolute top-3 right-3 p-2 rounded-full bg-card/90 text-foreground opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive hover:text-destructive-foreground"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Heart */}
              <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <Heart className="w-5 h-5 text-primary-foreground fill-primary/50" />
              </div>
            </div>
          ))}

          {/* Empty State Placeholders */}
          {galleryImages.length === 0 && (
            <>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="aspect-square rounded-2xl bg-gradient-to-br from-muted/50 to-muted/30 flex items-center justify-center border border-primary/5"
                >
                  <ImageIcon className="w-10 h-10 text-muted-foreground/30" />
                </div>
              ))}
            </>
          )}
        </div>

        {/* Image Modal */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/90 backdrop-blur-sm p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div className="relative max-w-5xl max-h-[90vh] w-full">
              <img
                src={selectedImage}
                alt="Preview"
                className="w-full h-full object-contain rounded-2xl shadow-2xl"
              />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-3 rounded-full bg-card text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
