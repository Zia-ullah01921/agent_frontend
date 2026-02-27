"use client"

import { useState } from "react"
import { AppSidebar, type View } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { DashboardView } from "@/components/dashboard-view"
import { LiveCallsView } from "@/components/live-calls-view"
import { TicketsView } from "@/components/tickets-view"
import { CallersView } from "@/components/callers-view"
import { RoutesView } from "@/components/routes-view"
import { FollowupsView } from "@/components/followups-view"

export default function SentinelApp() {
  const [activeView, setActiveView] = useState<View>("dashboard")

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar activeView={activeView} onViewChange={setActiveView} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 p-6 overflow-auto">
          {activeView === "dashboard" && <DashboardView />}
          {activeView === "calls" && <LiveCallsView />}
          {activeView === "tickets" && <TicketsView />}
          {activeView === "callers" && <CallersView />}
          {activeView === "routes" && <RoutesView />}
          {activeView === "followups" && <FollowupsView />}
        </main>
      </div>
    </div>
  )
}
