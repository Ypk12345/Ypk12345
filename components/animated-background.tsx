"use client"

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Gradient Orbs */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] animate-pulse-soft" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px] animate-pulse-soft" style={{ animationDelay: "2s" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] animate-pulse-soft" style={{ animationDelay: "4s" }} />
      
      {/* Floating Shapes */}
      <svg className="absolute top-20 left-[10%] w-16 h-16 text-primary/10 animate-float" viewBox="0 0 100 100" fill="currentColor">
        <circle cx="50" cy="50" r="40" />
      </svg>
      
      <svg className="absolute top-[30%] right-[15%] w-12 h-12 text-accent/15 animate-float-slow" viewBox="0 0 100 100" fill="currentColor">
        <path d="M50 10 L90 90 L10 90 Z" />
      </svg>
      
      <svg className="absolute bottom-[20%] left-[20%] w-20 h-20 text-primary/8 animate-float" style={{ animationDelay: "1s" }} viewBox="0 0 100 100" fill="currentColor">
        <rect x="20" y="20" width="60" height="60" rx="10" />
      </svg>
      
      <svg className="absolute top-[60%] right-[25%] w-14 h-14 text-accent/10 animate-float-slow" style={{ animationDelay: "3s" }} viewBox="0 0 100 100" fill="currentColor">
        <polygon points="50,5 95,35 80,95 20,95 5,35" />
      </svg>
      
      <svg className="absolute bottom-[40%] left-[5%] w-10 h-10 text-primary/12 animate-float" style={{ animationDelay: "2s" }} viewBox="0 0 100 100" fill="currentColor">
        <circle cx="50" cy="50" r="35" />
      </svg>
      
      {/* Hearts */}
      <svg className="absolute top-[15%] right-[30%] w-8 h-8 text-primary/15 animate-float-slow" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
      
      <svg className="absolute bottom-[30%] right-[10%] w-6 h-6 text-primary/10 animate-float" style={{ animationDelay: "4s" }} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
      
      {/* Stars */}
      <svg className="absolute top-[45%] left-[15%] w-6 h-6 text-accent/15 animate-float-slow" style={{ animationDelay: "1.5s" }} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      
      <svg className="absolute top-[70%] right-[40%] w-5 h-5 text-primary/10 animate-float" style={{ animationDelay: "3.5s" }} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.015]" style={{
        backgroundImage: `
          linear-gradient(oklch(0.60 0.18 340) 1px, transparent 1px),
          linear-gradient(90deg, oklch(0.60 0.18 340) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px'
      }} />
    </div>
  )
}
