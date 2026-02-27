"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { api, type Call, type Caller, type Transcript } from "@/lib/api"
import {
  Phone,
  PhoneOff,
  UserRoundPlus,
  Clock,
  Mic,
  AlertTriangle,
  Bot,
  User,
  Headset,
} from "lucide-react"
import { cn } from "@/lib/utils"

export function LiveCallsView() {
  const [calls, setCalls] = useState<Call[]>([])
  const [callers, setCallers] = useState<Caller[]>([])
  const [transcripts, setTranscripts] = useState<Transcript[]>([])
  const [selectedCallId, setSelectedCallId] = useState<number | null>(null)

  useEffect(() => {
    const loadCalls = () => {
      Promise.all([api.calls.list(), api.callers.list()])
        .then(([callsData, callersData]) => {
          setCalls(callsData)
          setCallers(callersData)
          // Pehli baar hi selected call set karo
          setSelectedCallId(prev => {
            if (prev !== null) return prev
            const firstActive = callsData.find((c: Call) => c.status === "active")
            return firstActive ? firstActive.id : null
          })
        })
        .catch(console.error)
    }

    loadCalls()
    // Har 4 second baad refresh — live calls show hone ke liye
    const interval = setInterval(loadCalls, 4000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (selectedCallId === null) return
    const loadTranscripts = () => {
      api.transcripts.byCall(selectedCallId)
        .then(setTranscripts)
        .catch(console.error)
    }
    loadTranscripts()
    // Active call mein transcript live update ke liye har 3 sec
    const interval = setInterval(loadTranscripts, 3000)
    return () => clearInterval(interval)
  }, [selectedCallId])

  const activeCalls = calls.filter(c => c.status === "active")
  const recentCalls = calls.filter(c => c.status !== "active").slice(0, 4)
  const selectedTranscripts = transcripts
    .filter(t => t.call_id === selectedCallId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

  const selectedCall = calls.find(c => c.id === selectedCallId)
  const selectedCaller = selectedCall ? callers.find(c => c.id === selectedCall.caller_id) : null

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Live Calls
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor active calls and view real-time transcriptions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Call List */}
        <div className="flex flex-col gap-4">
          {/* Active */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Active ({activeCalls.length})
                </CardTitle>
                <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {activeCalls.map(call => (
                <CallCard
                  key={call.id}
                  call={call}
                  callers={callers}
                  isSelected={selectedCallId === call.id}
                  onClick={() => setSelectedCallId(call.id)}
                />
              ))}
            </CardContent>
          </Card>

          {/* Recent */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Recent
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {recentCalls.map(call => (
                <CallCard
                  key={call.id}
                  call={call}
                  callers={callers}
                  isSelected={selectedCallId === call.id}
                  onClick={() => setSelectedCallId(call.id)}
                />
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Transcript Panel */}
        <Card className="lg:col-span-2 bg-card border-border flex flex-col">
          {selectedCall ? (
            <>
              {/* Call Info Header */}
              <CardHeader className="pb-3 border-b border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary">
                      <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {selectedCaller?.name || "Unknown Caller"}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{selectedCaller?.phone_number}</span>
                        <span className="text-border">|</span>
                        <span>{selectedCaller?.last_location}</span>
                        <span className="text-border">|</span>
                        <span>{selectedCaller?.preferred_language}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedCall.status === "active" && (
                      <>
                        <Button size="sm" variant="outline" className="text-xs gap-1.5 border-border text-muted-foreground hover:text-foreground">
                          <UserRoundPlus className="w-3.5 h-3.5" />
                          Transfer
                        </Button>
                        <Button size="sm" variant="destructive" className="text-xs gap-1.5">
                          <PhoneOff className="w-3.5 h-3.5" />
                          End Call
                        </Button>
                      </>
                    )}
                    {selectedCall.call_type === "emergency" && (
                      <Badge className="bg-emergency/20 text-emergency border-emergency/30 gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        EMERGENCY
                      </Badge>
                    )}
                    <CallStatusBadge status={selectedCall.status} />
                  </div>
                </div>
              </CardHeader>

              {/* Transcript */}
              <CardContent className="flex-1 pt-4">
                <ScrollArea className="h-[500px] pr-4">
                  <div className="flex flex-col gap-4">
                    {selectedTranscripts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                        <Mic className="w-8 h-8 mb-2 opacity-40" />
                        <p className="text-sm">No transcript available</p>
                      </div>
                    ) : (
                      selectedTranscripts.map((t) => (
                        <TranscriptBubble key={t.id} transcript={t} />
                      ))
                    )}

                    {selectedCall.status === "active" && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground pl-12">
                        <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                        <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse delay-150" />
                        <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse delay-300" />
                        <span className="ml-1">Listening...</span>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center py-20">
              <div className="flex flex-col items-center text-muted-foreground">
                <Phone className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-sm">Select a call to view transcript</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}

function CallCard({
  call,
  callers,
  isSelected,
  onClick,
}: {
  call: Call
  callers: Caller[]
  isSelected: boolean
  onClick: () => void
}) {
  const caller = callers.find(c => c.id === call.caller_id)

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg border text-left transition-colors w-full",
        isSelected
          ? "bg-primary/5 border-primary/30"
          : "bg-secondary/30 border-border hover:bg-secondary/60"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-full shrink-0",
          call.status === "active" ? "bg-primary/10" : "bg-secondary",
          call.status === "transferred" && "bg-emergency/10"
        )}
      >
        <Phone
          className={cn(
            "w-3.5 h-3.5",
            call.status === "active" ? "text-primary" : "text-muted-foreground",
            call.status === "transferred" && "text-emergency"
          )}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {caller?.name || "Unknown"}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span className="font-mono">{formatTime(call.started_at)}</span>
          <span className="capitalize text-border">- {call.call_type}</span>
        </div>
      </div>
      <CallStatusBadge status={call.status} small />
    </button>
  )
}

function TranscriptBubble({ transcript }: { transcript: Transcript }) {
  const isBot = transcript.speaker_type === "bot"
  const isAgent = transcript.speaker_type === "agent"
  const isCaller = transcript.speaker_type === "caller"

  const SpeakerIcon = isBot ? Bot : isAgent ? Headset : User

  return (
    <div className={cn("flex gap-3", isCaller && "flex-row-reverse")}>
      <div
        className={cn(
          "flex items-center justify-center w-7 h-7 rounded-full shrink-0 mt-1",
          isBot && "bg-primary/10",
          isAgent && "bg-chart-2/10",
          isCaller && "bg-secondary"
        )}
      >
        <SpeakerIcon
          className={cn(
            "w-3.5 h-3.5",
            isBot && "text-primary",
            isAgent && "text-chart-2",
            isCaller && "text-muted-foreground"
          )}
        />
      </div>
      <div
        className={cn(
          "flex flex-col max-w-[75%]",
          isCaller && "items-end"
        )}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {transcript.speaker_type === "bot" ? "Sentinel AI" : transcript.speaker_type === "agent" ? "Agent" : "Caller"}
          </span>
          <span className="text-[10px] text-muted-foreground/50">
            {formatTime(transcript.created_at)}
          </span>
          <SentimentDot score={transcript.sentiment_score} />
        </div>
        <div
          className={cn(
            "rounded-lg px-3.5 py-2.5 text-sm leading-relaxed",
            isBot && "bg-primary/10 text-foreground",
            isAgent && "bg-chart-2/10 text-foreground",
            isCaller && "bg-secondary text-foreground"
          )}
          dir={transcript.text_content.match(/[\u0600-\u06FF]/) ? "rtl" : "ltr"}
        >
          {transcript.text_content}
        </div>
      </div>
    </div>
  )
}

function SentimentDot({ score }: { score: number }) {
  const color = score > 0.3
    ? "bg-primary"
    : score < -0.3
    ? "bg-emergency"
    : "bg-chart-2"

  return (
    <span className={cn("w-1.5 h-1.5 rounded-full", color)} title={`Sentiment: ${score.toFixed(2)}`} />
  )
}

function CallStatusBadge({ status, small }: { status: string; small?: boolean }) {
  const map: Record<string, { label: string; className: string }> = {
    active: { label: "Live", className: "bg-primary/20 text-primary border-primary/30" },
    completed: { label: "Done", className: "bg-muted text-muted-foreground border-border" },
    dropped: { label: "Dropped", className: "bg-chart-4/20 text-chart-4 border-chart-4/30" },
    transferred: { label: "Transferred", className: "bg-emergency/20 text-emergency border-emergency/30" },
  }
  const item = map[status] || map.completed

  return (
    <Badge
      variant="outline"
      className={cn(
        item.className,
        small ? "text-[9px] px-1.5 py-0" : "text-[10px]"
      )}
    >
      {item.label}
    </Badge>
  )
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}
