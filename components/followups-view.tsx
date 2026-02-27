"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api, type OutboundFollowup, type Call, type Caller, type FollowUpStatus } from "@/lib/api"
import {
  PhoneOutgoing,
  PhoneCall,
  PhoneOff,
  CheckCircle2,
  Clock,
  RotateCcw,
  AlertCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

export function FollowupsView() {
  const [outboundFollowups, setOutboundFollowups] = useState<OutboundFollowup[]>([])
  const [calls, setCalls] = useState<Call[]>([])
  const [callers, setCallers] = useState<Caller[]>([])

  useEffect(() => {
    Promise.all([api.followups.list(), api.calls.list(), api.callers.list()])
      .then(([followupsData, callsData, callersData]) => {
        setOutboundFollowups(followupsData)
        setCalls(callsData)
        setCallers(callersData)
      })
      .catch(console.error)
  }, [])

  const pendingCount = outboundFollowups.filter(f => f.status === "pending").length
  const completedCount = outboundFollowups.filter(f => f.status === "completed").length

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Outbound Follow-ups
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track and manage follow-up calls for dropped or unresolved sessions
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total</p>
            <p className="text-3xl font-semibold text-foreground mt-2 font-mono">{outboundFollowups.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pending</p>
            <p className="text-3xl font-semibold text-chart-2 mt-2 font-mono">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Completed</p>
            <p className="text-3xl font-semibold text-primary mt-2 font-mono">{completedCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Avg Retries</p>
            <p className="text-3xl font-semibold text-foreground mt-2 font-mono">
              {(outboundFollowups.reduce((s, f) => s + f.retry_count, 0) / outboundFollowups.length).toFixed(1)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">ID</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Original Caller</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Status</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Retries</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Created</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {outboundFollowups.map(followup => {
                const call = calls.find(c => c.id === followup.original_call_id)
                const caller = call ? callers.find(c => c.id === call.caller_id) : null

                return (
                  <TableRow key={followup.id} className="border-border hover:bg-secondary/30">
                    <TableCell>
                      <span className="text-sm font-mono text-muted-foreground">#{followup.id}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-secondary text-xs font-medium text-foreground">
                          {caller?.name.charAt(0) || "?"}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{caller?.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground font-mono">{caller?.phone_number}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <FollowUpStatusBadge status={followup.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <RotateCcw className="w-3 h-3 text-muted-foreground" />
                        <span className="text-sm font-mono text-foreground">{followup.retry_count}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(followup.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </TableCell>
                    <TableCell>
                      {followup.status === "pending" && (
                        <Button size="sm" variant="outline" className="text-xs gap-1.5 border-border text-muted-foreground hover:text-foreground h-7">
                          <PhoneOutgoing className="w-3 h-3" />
                          Call Now
                        </Button>
                      )}
                      {followup.status === "failed" && (
                        <Button size="sm" variant="outline" className="text-xs gap-1.5 border-chart-4/30 text-chart-4 hover:text-foreground h-7">
                          <RotateCcw className="w-3 h-3" />
                          Retry
                        </Button>
                      )}
                      {(followup.status === "completed" || followup.status === "called") && (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function FollowUpStatusBadge({ status }: { status: FollowUpStatus }) {
  const map: Record<FollowUpStatus, { label: string; className: string; icon: React.ElementType }> = {
    pending: { label: "Pending", className: "bg-chart-2/20 text-chart-2", icon: Clock },
    called: { label: "Called", className: "bg-chart-3/20 text-chart-3", icon: PhoneCall },
    failed: { label: "Failed", className: "bg-emergency/20 text-emergency", icon: PhoneOff },
    completed: { label: "Completed", className: "bg-primary/20 text-primary", icon: CheckCircle2 },
  }
  const item = map[status]
  const Icon = item.icon
  return (
    <Badge variant="outline" className={cn("text-[10px] border-transparent gap-1", item.className)}>
      <Icon className="w-3 h-3" />
      {item.label}
    </Badge>
  )
}
