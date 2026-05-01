"use client"

import { useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface CursorButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  variant?: "primary" | "secondary" | "outline"
}

export function CursorButton({ children, className, variant = "primary", ...props }: CursorButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    setCursorPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  const variantStyles = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    outline: "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground",
  }

  return (
    <button
      ref={buttonRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative overflow-hidden px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 cursor-none",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {isHovered && (
        <span
          className="pointer-events-none absolute w-8 h-8 rounded-full bg-white/30 -translate-x-1/2 -translate-y-1/2 transition-transform duration-100"
          style={{
            left: cursorPosition.x,
            top: cursorPosition.y,
          }}
        />
      )}
      {isHovered && (
        <span
          className="pointer-events-none absolute w-3 h-3 rounded-full bg-white -translate-x-1/2 -translate-y-1/2"
          style={{
            left: cursorPosition.x,
            top: cursorPosition.y,
          }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  )
}
