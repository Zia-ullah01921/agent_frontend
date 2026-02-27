"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bell, Search, Sun, Moon, Wifi } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export function TopBar() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search calls, tickets, callers..."
            className="pl-9 bg-secondary border-border text-sm h-9"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Connection status */}
        <Badge variant="outline" className="border-primary/30 text-primary gap-1.5 text-xs hidden sm:flex">
          <Wifi className="w-3 h-3" />
          Connected
        </Badge>

        {/* Theme Toggle */}
        {mounted && (
          <Button
            variant="ghost"
            size="sm"
            className="w-9 h-9 p-0 text-muted-foreground hover:text-foreground"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title={theme === "dark" ? "Light Mode" : "Dark Mode"}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
        )}

        {/* Notifications */}
        <Button variant="ghost" size="sm" className="relative text-muted-foreground hover:text-foreground w-9 h-9 p-0">
          <Bell className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emergency text-[9px] font-bold text-emergency-foreground">
            3
          </span>
        </Button>

        {/* Agent avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-border">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-secondary text-foreground text-xs font-medium">
              OA
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:flex flex-col">
            <span className="text-xs font-medium text-foreground">Ops Agent</span>
            <span className="text-[10px] text-muted-foreground">Admin</span>
          </div>
        </div>
      </div>
    </header>
  )
}
