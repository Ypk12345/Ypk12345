"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { Send, Sparkles, Bot, User, Trash2, Copy, Check, Loader2, Clock, MessageSquare, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const suggestedQuestions = [
  "Bugun nasil hissediyorsun?",
  "6 Ocak'a ne kadar kaldi?",
  "Bana ilham verici bir sey soyler misin?",
  "Bir hikaye anlat",
  "Saka yap beni guldir",
  "Guzel bir soz soyle",
]

const MAX_CHARS = 500

function formatTime(date: Date): string {
  return date.toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

// Typing dots animation component
function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-1">
      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
    </div>
  )
}

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState("")
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const charCount = inputValue.length
  const isOverLimit = charCount > MAX_CHARS

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streamingContent])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + "px"
    }
  }, [inputValue])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return
    
    setError(null)
    setIsLoading(true)
    setStreamingContent("")
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    }
    
    setMessages(prev => [...prev, userMessage])
    
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            id: m.id,
            role: m.role,
            parts: [{ type: "text", text: m.content }],
          })),
        }),
      })
      
      if (!response.ok) {
        throw new Error("API error")
      }
      
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ""
      
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          
          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split("\n")
          
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim()
              if (data === "[DONE]") continue
              
              try {
                const parsed = JSON.parse(data)
                if (parsed.type === "text-delta" && parsed.delta) {
                  fullContent += parsed.delta
                  setStreamingContent(fullContent)
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }
      }
      
      // Add assistant message
      if (fullContent) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: fullContent,
          timestamp: new Date(),
        }
        setMessages(prev => [...prev, assistantMessage])
      }
    } catch (err) {
      console.error("Chat error:", err)
      setError("Bir hata olustu. Lutfen tekrar deneyin.")
    } finally {
      setIsLoading(false)
      setStreamingContent("")
    }
  }, [isLoading, messages])

  const handleSend = () => {
    if (inputValue.trim() && !isLoading && !isOverLimit) {
      sendMessage(inputValue)
      setInputValue("")
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto"
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSuggestionClick = (question: string) => {
    if (!isLoading) {
      sendMessage(question)
    }
  }

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleClear = () => {
    setMessages([])
    setError(null)
  }

  const totalMessages = messages.length

  return (
    <section className="py-8 px-4 h-[calc(100vh-8rem)]">
      <div className="max-w-3xl mx-auto h-full flex flex-col">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Yapay Zeka Asistan</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif mb-2">AI Sohbet</h2>
          <p className="text-muted-foreground text-sm">
            Meyra&apos;nin ozel asistani ile sohbet et
          </p>
        </div>

        {/* Chat Container */}
        <div className="flex-1 bg-card/50 backdrop-blur-sm rounded-2xl border border-primary/10 shadow-lg overflow-hidden flex flex-col">
          {/* Status Bar */}
          {totalMessages > 0 && (
            <div className="px-4 py-2 border-b border-primary/10 bg-card/60 flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {totalMessages} mesaj
                </span>
                {isLoading && (
                  <span className="flex items-center gap-1.5 text-primary">
                    <Zap className="w-3.5 h-3.5 animate-pulse" />
                    AI yaziyor...
                  </span>
                )}
              </div>
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Cevrimici
              </span>
            </div>
          )}

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && !isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 animate-pulse">
                  <Bot className="w-10 h-10 text-primary" />
                </div>
                <h3 className="font-serif text-lg mb-2">Merhaba!</h3>
                <p className="text-muted-foreground text-sm max-w-xs mb-6">
                  Ben Meyra&apos;nin ozel yapay zeka asistaniyim. Seninle sohbet etmek icin sabirsizlaniyorum!
                </p>
                
                {/* Suggested Questions */}
                <div className="w-full max-w-md">
                  <p className="text-xs text-muted-foreground mb-3">Onerilere goz at:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {suggestedQuestions.map((question, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(question)}
                        disabled={isLoading}
                        className="text-left p-3 rounded-xl bg-muted/50 hover:bg-muted border border-primary/10 hover:border-primary/20 transition-all text-sm text-foreground/80 hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed group"
                      >
                        <span className="group-hover:translate-x-1 inline-block transition-transform">
                          {question}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => {
                  const isUser = message.role === "user"
                  
                  return (
                    <div
                      key={message.id}
                      className={cn(
                        "flex gap-3 animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
                        isUser ? "justify-end" : "justify-start"
                      )}
                    >
                      {!isUser && (
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-primary" />
                        </div>
                      )}
                      
                      <div className="flex flex-col gap-1 max-w-[80%]">
                        <div
                          className={cn(
                            "group rounded-2xl px-4 py-3 relative",
                            isUser
                              ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-br-md"
                              : "bg-muted text-foreground rounded-bl-md"
                          )}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                            {message.content}
                          </p>
                          
                          {/* Copy button for AI messages */}
                          {!isUser && message.content && (
                            <button
                              onClick={() => handleCopy(message.content, message.id)}
                              className="absolute -right-10 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-muted"
                              title="Kopyala"
                            >
                              {copiedId === message.id ? (
                                <Check className="w-4 h-4 text-green-500" />
                              ) : (
                                <Copy className="w-4 h-4 text-muted-foreground" />
                              )}
                            </button>
                          )}
                        </div>
                        
                        {/* Timestamp */}
                        <span className={cn(
                          "text-[10px] text-muted-foreground/60 flex items-center gap-1",
                          isUser ? "justify-end" : "justify-start"
                        )}>
                          <Clock className="w-3 h-3" />
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      
                      {isUser && (
                        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-primary" />
                        </div>
                      )}
                    </div>
                  )
                })}
                
                {/* Streaming message */}
                {isLoading && streamingContent && (
                  <div className="flex gap-3 justify-start animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                    <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3 max-w-[80%]">
                      <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                        {streamingContent}
                        <span className="inline-block w-2 h-4 bg-primary/60 ml-1 animate-pulse" />
                      </p>
                    </div>
                  </div>
                )}
                
                {/* Typing indicator */}
                {isLoading && !streamingContent && (
                  <div className="flex gap-3 justify-start animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                    <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                      <TypingDots />
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Error message */}
          {error && (
            <div className="mx-4 mb-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 border-t border-primary/10 bg-card/80">
            {/* Action buttons */}
            {messages.length > 0 && (
              <div className="flex items-center justify-between mb-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClear}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  Temizle
                </Button>
                
                {/* Quick suggestions when chat is active */}
                <div className="flex gap-1.5">
                  {suggestedQuestions.slice(0, 2).map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSuggestionClick(q)}
                      disabled={isLoading}
                      className="px-2.5 py-1 text-[10px] rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                    >
                      {q.slice(0, 15)}...
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <Textarea
                  ref={textareaRef}
                  placeholder="Mesajini yaz..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  rows={1}
                  className={cn(
                    "flex-1 min-h-[44px] max-h-32 rounded-xl bg-muted/50 border-primary/10 focus:border-primary resize-none pr-16",
                    isOverLimit && "border-destructive focus:border-destructive"
                  )}
                />
                
                {/* Character counter */}
                <span className={cn(
                  "absolute right-3 bottom-3 text-[10px]",
                  isOverLimit ? "text-destructive" : charCount > MAX_CHARS * 0.8 ? "text-amber-500" : "text-muted-foreground/50"
                )}>
                  {charCount}/{MAX_CHARS}
                </span>
              </div>

              <Button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading || isOverLimit}
                className="h-11 px-4 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
            
            {/* Footer info */}
            <div className="flex items-center justify-between mt-3 text-[10px] text-muted-foreground/60">
              <span>Enter ile gonder, Shift+Enter ile yeni satir</span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                AI tarafindan desteklenmektedir
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
