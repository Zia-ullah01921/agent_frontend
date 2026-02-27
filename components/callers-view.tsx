"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api, type Caller, type Call } from "@/lib/api"
import { Phone, MapPin, Globe, Clock } from "lucide-react"

export function CallersView() {
  const [callers, setCallers] = useState<Caller[]>([])
  const [calls, setCalls] = useState<Call[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.callers.list(), api.calls.list()])
      .then(([callersData, callsData]) => {
        setCallers(callersData)
        setCalls(callsData)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <span className="text-sm">Loading callers...</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Caller Directory
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          All registered callers and their contact information
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Callers</p>
            <p className="text-3xl font-semibold text-foreground mt-2 font-mono">{callers.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Urdu Speakers</p>
            <p className="text-3xl font-semibold text-foreground mt-2 font-mono">
              {callers.filter(c => c.preferred_language === "Urdu").length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Unique Locations</p>
            <p className="text-3xl font-semibold text-foreground mt-2 font-mono">
              {new Set(callers.map(c => c.last_location)).size}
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
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Caller</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Phone</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Language</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Location</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Total Calls</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Registered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {callers.map(caller => {
                const callerCalls = calls.filter(c => c.caller_id === caller.id)
                return (
                  <TableRow key={caller.id} className="border-border hover:bg-secondary/30">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary text-sm font-medium text-foreground">
                          {caller.name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-foreground">{caller.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-mono">
                        <Phone className="w-3 h-3" />
                        {caller.phone_number}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3 h-3 text-muted-foreground" />
                        <Badge variant="outline" className="text-[10px] border-border text-muted-foreground">
                          {caller.preferred_language}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {caller.last_location}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-mono text-foreground">{callerCalls.length}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(caller.created_at).toLocaleDateString()}
                      </div>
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
