"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api, type MaintenanceRoute } from "@/lib/api"
import { Route, Calendar, MapPin, CheckCircle2, Clock, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export function RoutesView() {
  const [maintenanceRoutes, setMaintenanceRoutes] = useState<MaintenanceRoute[]>([])

  useEffect(() => {
    api.maintenanceRoutes.list()
      .then(setMaintenanceRoutes)
      .catch(console.error)
  }, [])

  const activeCount = maintenanceRoutes.filter(r => r.status === "active").length
  const pendingCount = maintenanceRoutes.filter(r => r.status === "pending").length

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Maintenance Routes
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Active and scheduled maintenance operations across areas
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Routes</p>
            <p className="text-3xl font-semibold text-foreground mt-2 font-mono">{maintenanceRoutes.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active</p>
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            </div>
            <p className="text-3xl font-semibold text-primary mt-2 font-mono">{activeCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pending</p>
            <p className="text-3xl font-semibold text-chart-2 mt-2 font-mono">{pendingCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Routes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {maintenanceRoutes.map(route => {
          const StatusIcon = route.status === "active" ? CheckCircle2 :
                            route.status === "pending" ? Clock : AlertCircle
          const statusColor = route.status === "active" ? "text-primary" :
                             route.status === "pending" ? "text-chart-2" : "text-muted-foreground"

          return (
            <Card key={route.id} className="bg-card border-border hover:border-primary/20 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary">
                      <Route className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{route.area_name}</p>
                      <p className="text-xs text-muted-foreground">Route #{route.id}</p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] border-transparent capitalize",
                      route.status === "active" && "bg-primary/20 text-primary",
                      route.status === "pending" && "bg-chart-2/20 text-chart-2",
                      route.status === "completed" && "bg-muted text-muted-foreground"
                    )}
                  >
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {route.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(route.scheduled_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>{route.area_name.split(" ")[0]}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
