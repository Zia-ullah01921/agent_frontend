// Central API service - connects React frontend to Laravel backend

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`)
  return res.json()
}

// -------------------------
// Types (mirrors mock-data)
// -------------------------
export type CallStatus = "active" | "completed" | "dropped" | "transferred"
export type TicketStatus = "backlog" | "in_progress" | "resolved" | "escalated"
export type Priority = "low" | "medium" | "high" | "emergency"
export type Category = "maintenance" | "bus_route" | "water" | "electricity" | "sanitation" | "other"
export type FollowUpStatus = "pending" | "called" | "failed" | "completed"

export interface Caller {
  id: number
  phone_number: string
  name: string
  preferred_language: string
  last_location: string
  created_at: string
}

export interface Call {
  id: number
  caller_id: number
  caller?: Caller
  session_id: string
  status: CallStatus
  call_type: string
  started_at: string
  ended_at: string | null
}

export interface Transcript {
  id: number
  call_id: number
  speaker_type: "caller" | "agent" | "bot"
  audio_url: string
  text_content: string
  sentiment_score: number
  created_at: string
}

export interface Ticket {
  id: number
  call_id: number
  triage_engine_id: string
  status: TicketStatus
  priority: Priority
  category: Category
  description: string
  assigned_agent_id: number | null
  created_at: string
}

export interface MaintenanceRoute {
  id: number
  area_name: string
  status: "active" | "pending" | "completed"
  scheduled_date: string
}

export interface OutboundFollowup {
  id: number
  original_call_id: number
  status: FollowUpStatus
  retry_count: number
  created_at: string
}

export interface DashboardStats {
  totalCalls: number
  activeCalls: number
  resolvedToday: number
  pendingTickets: number
  emergencyCount: number
  avgSentiment: number
  callsPerHour: { hour: string; count: number }[]
  categoryBreakdown: { name: string; value: number }[]
  priorityBreakdown: { name: string; value: number }[]
}

// -------------------------
// API calls
// -------------------------
export const api = {
  dashboard: {
    stats: () => apiFetch<DashboardStats>("/dashboard/stats"),
  },
  callers: {
    list: () => apiFetch<Caller[]>("/callers"),
  },
  calls: {
    list: () => apiFetch<Call[]>("/calls"),
    active: () => apiFetch<Call[]>("/calls/active"),
  },
  transcripts: {
    byCall: (callId: number) => apiFetch<Transcript[]>(`/transcripts/by-call/${callId}`),
  },
  tickets: {
    list: () => apiFetch<Ticket[]>("/tickets"),
  },
  maintenanceRoutes: {
    list: () => apiFetch<MaintenanceRoute[]>("/maintenance-routes"),
  },
  followups: {
    list: () => apiFetch<OutboundFollowup[]>("/followups"),
  },
}
