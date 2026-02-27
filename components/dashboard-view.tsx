"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { api, type DashboardStats, type Call, type Caller, type Ticket as TicketData } from "@/lib/api"
import {
  Phone,
  Ticket,
  AlertTriangle,
  TrendingUp,
  Activity,
  Clock,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const PRIORITY_COLORS: Record<string, string> = {
  Low: "oklch(0.60 0 0)",
  Medium: "oklch(0.75 0.15 80)",
  High: "oklch(0.65 0.18 30)",
  Emergency: "oklch(0.60 0.24 25)",
}

export function DashboardView() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activeCalls, setActiveCalls] = useState<Call[]>([])
  const [callers, setCallers] = useState<Caller[]>([])
  const [tickets, setTickets] = useState<TicketData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = () => {
      Promise.all([
        api.dashboard.stats(),
        api.calls.active(),
        api.callers.list(),
        api.tickets.list(),
      ]).then(([statsData, activeCallsData, callersData, ticketsData]) => {
        setStats(statsData)
        setActiveCalls(activeCallsData)
        setCallers(callersData)
        setTickets(ticketsData)
      }).catch(console.error).finally(() => setLoading(false))
    }

    loadData()
    // Har 5 second baad dashboard update
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <span className="text-sm">Loading dashboard...</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
            Mission Control
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time triage overview for today, February 24
          </p>
        </div>
        <Badge variant="outline" className="border-primary/30 text-primary gap-1.5 px-3 py-1">
          <Activity className="w-3 h-3" />
          System Online
        </Badge>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Calls"
          value={stats?.activeCalls ?? 0}
          subtitle="Currently in progress"
          icon={Phone}
          accent="primary"
          pulse
        />
        <StatCard
          title="Total Calls Today"
          value={stats?.totalCalls ?? 0}
          subtitle="+23% from yesterday"
          icon={TrendingUp}
          accent="chart-2"
        />
        <StatCard
          title="Pending Tickets"
          value={stats?.pendingTickets ?? 0}
          subtitle={`${stats?.resolvedToday ?? 0} resolved today`}
          icon={Ticket}
          accent="chart-3"
        />
        <StatCard
          title="Emergencies"
          value={stats?.emergencyCount ?? 0}
          subtitle="Requires immediate action"
          icon={AlertTriangle}
          accent="emergency"
          pulse={(stats?.emergencyCount ?? 0) > 0}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Call Volume Chart */}
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Call Volume Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.callsPerHour ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.008 260)" />
                  <XAxis
                    dataKey="hour"
                    stroke="oklch(0.50 0 0)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="oklch(0.50 0 0)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.16 0.005 260)",
                      border: "1px solid oklch(0.25 0.008 260)",
                      borderRadius: "8px",
                      color: "oklch(0.95 0 0)",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="oklch(0.72 0.17 162)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Priority Breakdown */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Priority Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.priorityBreakdown ?? []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(stats?.priorityBreakdown ?? []).map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={PRIORITY_COLORS[entry.name]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.16 0.005 260)",
                      border: "1px solid oklch(0.25 0.008 260)",
                      borderRadius: "8px",
                      color: "oklch(0.95 0 0)",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-3 mt-2">
              {(stats?.priorityBreakdown ?? []).map((p) => (
                <div key={p.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: PRIORITY_COLORS[p.name] }}
                  />
                  {p.name} ({p.value})
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Calls & Recent Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Active Calls List */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Calls
              </CardTitle>
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {activeCalls.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active calls</p>
            ) : (
              activeCalls.map((call) => {
                const caller = callers.find(c => c.id === call.caller_id)
                return (
                  <div
                    key={call.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                        <Phone className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {caller?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {caller?.phone_number} - {caller?.last_location}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground font-mono">
                        {getCallDuration(call.started_at)}
                      </span>
                      <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px]">
                        LIVE
                      </Badge>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Recent Tickets */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recent Tickets
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {tickets.slice(0, 5).map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border"
              >
                <div className="flex items-center gap-3">
                  <PriorityIndicator priority={ticket.priority} />
                  <div>
                    <p className="text-sm font-medium text-foreground line-clamp-1">
                      {ticket.description}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {ticket.category.replace("_", " ")} - #{ticket.id}
                    </p>
                  </div>
                </div>
                <StatusBadge status={ticket.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  pulse,
}: {
  title: string
  value: number
  subtitle: string
  icon: React.ElementType
  accent: string
  pulse?: boolean
}) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="pt-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {title}
            </p>
            <p className="text-3xl font-semibold text-foreground mt-2 font-mono">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          </div>
          <div className={`relative flex items-center justify-center w-10 h-10 rounded-lg bg-${accent}/10`}>
            <Icon className={`w-5 h-5 text-${accent}`} />
            {pulse && (
              <span className={`absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5`}>
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-${accent} opacity-75`} />
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 bg-${accent}`} />
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function PriorityIndicator({ priority }: { priority: string }) {
  const colorMap: Record<string, string> = {
    low: "bg-muted-foreground",
    medium: "bg-chart-2",
    high: "bg-chart-4",
    emergency: "bg-emergency",
  }
  return (
    <span className={`w-1.5 h-8 rounded-full ${colorMap[priority] || "bg-muted-foreground"}`} />
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    backlog: { label: "Backlog", className: "bg-muted text-muted-foreground" },
    in_progress: { label: "In Progress", className: "bg-chart-3/20 text-chart-3" },
    resolved: { label: "Resolved", className: "bg-primary/20 text-primary" },
    escalated: { label: "Escalated", className: "bg-emergency/20 text-emergency" },
  }
  const item = map[status] || map.backlog
  return (
    <Badge variant="outline" className={`${item.className} border-transparent text-[10px]`}>
      {item.label}
    </Badge>
  )
}

function getCallDuration(startedAt: string): string {
  const start = new Date(startedAt)
  const now = new Date("2026-02-24T11:15:00Z")
  const diff = Math.floor((now.getTime() - start.getTime()) / 1000)
  const mins = Math.floor(diff / 60)
  const secs = diff % 60
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
}
