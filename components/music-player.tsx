"use client"

import { useState, useRef, useEffect } from "react"
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music, Heart, Shuffle, Repeat, X, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

interface Track {
  id: string
  title: string
  artist: string
  duration: number
  liked: boolean
}

const defaultTracks: Track[] = [
  { id: "1", title: "Romantik Melodi", artist: "Aşk Şarkıları", duration: 180, liked: true },
  { id: "2", title: "Yıldızların Altında", artist: "Gece Melodileri", duration: 210, liked: false },
  { id: "3", title: "Seninle", artist: "Duygusal Anlar", duration: 195, liked: true },
  { id: "4", title: "Sonsuza Dek", artist: "Aşk Şarkıları", duration: 240, liked: false },
  { id: "5", title: "Kalbimin Sesi", artist: "Romantik Piyano", duration: 165, liked: true },
]

export function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [volume, setVolume] = useState(70)
  const [isMuted, setIsMuted] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [tracks, setTracks] = useState(defaultTracks)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  
  const progressInterval = useRef<NodeJS.Timeout | null>(null)

  const currentTrack = tracks[currentTrackIndex]

  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            handleNext()
            return 0
          }
          return prev + (100 / currentTrack.duration)
        })
      }, 1000)
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current)
      }
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current)
      }
    }
  }, [isPlaying, currentTrackIndex])

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
  }

  const handleNext = () => {
    if (shuffle) {
      let nextIndex = Math.floor(Math.random() * tracks.length)
      while (nextIndex === currentTrackIndex && tracks.length > 1) {
        nextIndex = Math.floor(Math.random() * tracks.length)
      }
      setCurrentTrackIndex(nextIndex)
    } else if (repeat && currentTrackIndex === tracks.length - 1) {
      setCurrentTrackIndex(0)
    } else {
      setCurrentTrackIndex((prev) => (prev + 1) % tracks.length)
    }
    setProgress(0)
  }

  const handlePrev = () => {
    if (progress > 10) {
      setProgress(0)
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length)
      setProgress(0)
    }
  }

  const toggleLike = (trackId: string) => {
    setTracks(tracks.map(t => 
      t.id === trackId ? { ...t, liked: !t.liked } : t
    ))
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const currentTime = (progress / 100) * currentTrack.duration

  return (
    <div className={cn(
      "fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 transition-all duration-300",
      isExpanded ? "h-auto" : "h-auto"
    )}>
      <div className="bg-card/95 backdrop-blur-xl rounded-2xl border border-primary/20 shadow-2xl shadow-primary/10 overflow-hidden">
        {/* Expanded View */}
        {isExpanded && (
          <div className="p-4 border-b border-primary/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium flex items-center gap-2">
                <Music className="w-4 h-4 text-primary" />
                Calisma Listesi
              </h3>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setIsExpanded(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {tracks.map((track, index) => (
                <button
                  key={track.id}
                  onClick={() => {
                    setCurrentTrackIndex(index)
                    setProgress(0)
                    setIsPlaying(true)
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 p-2 rounded-lg transition-all text-left",
                    index === currentTrackIndex 
                      ? "bg-primary/10 text-primary" 
                      : "hover:bg-muted/50"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-medium",
                    index === currentTrackIndex 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted"
                  )}>
                    {index === currentTrackIndex && isPlaying ? (
                      <div className="flex gap-0.5">
                        <span className="w-0.5 h-3 bg-current animate-pulse" />
                        <span className="w-0.5 h-3 bg-current animate-pulse" style={{ animationDelay: "0.2s" }} />
                        <span className="w-0.5 h-3 bg-current animate-pulse" style={{ animationDelay: "0.4s" }} />
                      </div>
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{track.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleLike(track.id)
                    }}
                  >
                    <Heart className={cn(
                      "w-3.5 h-3.5",
                      track.liked ? "fill-primary text-primary" : "text-muted-foreground"
                    )} />
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {formatTime(track.duration)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Player Controls */}
        <div className="p-4">
          {/* Track Info */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center shrink-0">
              <Music className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{currentTrack.title}</p>
              <p className="text-sm text-muted-foreground truncate">{currentTrack.artist}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={() => toggleLike(currentTrack.id)}
            >
              <Heart className={cn(
                "w-4 h-4",
                currentTrack.liked ? "fill-primary text-primary" : "text-muted-foreground"
              )} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <ChevronUp className={cn(
                "w-4 h-4 transition-transform",
                isExpanded ? "rotate-180" : ""
              )} />
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <Slider
              value={[progress]}
              onValueChange={(value) => setProgress(value[0])}
              max={100}
              step={0.1}
              className="cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(currentTrack.duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className={cn("h-8 w-8", shuffle && "text-primary")}
                onClick={() => setShuffle(!shuffle)}
              >
                <Shuffle className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10"
                onClick={handlePrev}
              >
                <SkipBack className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90"
                onClick={handlePlayPause}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10"
                onClick={handleNext}
              >
                <SkipForward className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className={cn("h-8 w-8", repeat && "text-primary")}
                onClick={() => setRepeat(!repeat)}
              >
                <Repeat className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2 mt-4">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume]}
              onValueChange={(value) => {
                setVolume(value[0])
                setIsMuted(false)
              }}
              max={100}
              step={1}
              className="cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
