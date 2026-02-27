"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api, type Ticket, type Call, type Caller, type TicketStatus, type Priority } from "@/lib/api"
import {
  Search,
  Filter,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  GripVertical,
  Droplets,
  Bus,
  Zap,
  Wrench,
  Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"

const COLUMNS: { id: TicketStatus; label: string; icon: React.ElementType; accent: string }[] = [
  { id: "backlog", label: "Backlog", icon: Clock, accent: "muted-foreground" },
  { id: "in_progress", label: "In Progress", icon: ArrowUpRight, accent: "chart-3" },
  { id: "escalated", label: "Escalated", icon: AlertTriangle, accent: "emergency" },
  { id: "resolved", label: "Resolved", icon: CheckCircle2, accent: "primary" },
]

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  water: Droplets,
  bus_route: Bus,
  electricity: Zap,
  maintenance: Wrench,
  sanitation: Trash2,
  other: AlertTriangle,
}

export function TicketsView() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [calls, setCalls] = useState<Call[]>([])
  const [callers, setCallers] = useState<Caller[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")

  useEffect(() => {
    Promise.all([api.tickets.list(), api.calls.list(), api.callers.list()])
      .then(([ticketsData, callsData, callersData]) => {
        setTickets(ticketsData)
        setCalls(callsData)
        setCallers(callersData)
      })
      .catch(console.error)
  }, [])

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter
    return matchesSearch && matchesPriority
  })

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
            Triage Board
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage and track complaint tickets by status
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64 bg-secondary border-border text-sm"
            />
          </div>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-36 bg-secondary border-border text-sm">
              <Filter className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="emergency">Emergency</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const columnTickets = filteredTickets.filter(t => t.status === col.id)
          const Icon = col.icon
          return (
            <div key={col.id} className="flex flex-col gap-3">
              {/* Column Header */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 text-${col.accent}`} />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {col.label}
                  </span>
                </div>
                <Badge variant="outline" className="text-[10px] border-border text-muted-foreground h-5 px-1.5">
                  {columnTickets.length}
                </Badge>
              </div>

              {/* Column Body */}
              <div className="flex flex-col gap-2 min-h-[200px]">
                {columnTickets.map(ticket => (
                  <TicketCard key={ticket.id} ticket={ticket} calls={calls} callers={callers} />
                ))}
                {columnTickets.length === 0 && (
                  <div className="flex-1 flex items-center justify-center p-4 rounded-lg border border-dashed border-border">
                    <p className="text-xs text-muted-foreground">No tickets</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TicketCard({ ticket, calls, callers }: { ticket: Ticket; calls: Call[]; callers: Caller[] }) {
  const call = calls.find(c => c.id === ticket.call_id)
  const caller = call ? callers.find(c => c.id === call.caller_id) : null
  const CategoryIcon = CATEGORY_ICONS[ticket.category] || AlertTriangle

  return (
    <Card className="bg-card border-border hover:border-primary/20 transition-colors group">
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground/30 mt-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex-1 min-w-0">
            {/* Priority + Category */}
            <div className="flex items-center gap-2 mb-2">
              <PriorityBadge priority={ticket.priority} />
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <CategoryIcon className="w-3 h-3" />
                <span className="capitalize">{ticket.category.replace("_", " ")}</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-foreground leading-relaxed line-clamp-2 mb-2">
              {ticket.description}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{caller?.name || "Unknown"}</span>
              <span className="font-mono">#{ticket.id}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const map: Record<Priority, { label: string; className: string }> = {
    low: { label: "Low", className: "bg-muted text-muted-foreground" },
    medium: { label: "Med", className: "bg-chart-2/20 text-chart-2" },
    high: { label: "High", className: "bg-chart-4/20 text-chart-4" },
    emergency: { label: "Urgent", className: "bg-emergency/20 text-emergency" },
  }
  const item = map[priority]
  return (
    <Badge variant="outline" className={cn("text-[9px] px-1.5 py-0 border-transparent", item.className)}>
      {item.label}
    </Badge>
  )
}
