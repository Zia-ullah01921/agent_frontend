// Mock data representing the Sentinel triage system database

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

export const callers: Caller[] = [
  { id: 1, phone_number: "+92-300-1234567", name: "Ahmed Khan", preferred_language: "Urdu", last_location: "Gulberg, Lahore", created_at: "2026-02-20T08:00:00Z" },
  { id: 2, phone_number: "+92-321-7654321", name: "Fatima Bibi", preferred_language: "Urdu", last_location: "Saddar, Karachi", created_at: "2026-02-21T10:30:00Z" },
  { id: 3, phone_number: "+92-333-9876543", name: "Muhammad Ali", preferred_language: "Punjabi", last_location: "Blue Area, Islamabad", created_at: "2026-02-22T14:15:00Z" },
  { id: 4, phone_number: "+92-345-1112233", name: "Aisha Siddiqui", preferred_language: "Urdu", last_location: "Clifton, Karachi", created_at: "2026-02-22T16:45:00Z" },
  { id: 5, phone_number: "+92-312-5556677", name: "Usman Tariq", preferred_language: "Urdu", last_location: "Model Town, Lahore", created_at: "2026-02-23T09:00:00Z" },
  { id: 6, phone_number: "+92-300-8889900", name: "Zainab Noor", preferred_language: "Sindhi", last_location: "Hyderabad", created_at: "2026-02-23T11:20:00Z" },
  { id: 7, phone_number: "+92-331-4445566", name: "Hassan Raza", preferred_language: "Urdu", last_location: "DHA, Lahore", created_at: "2026-02-24T07:30:00Z" },
  { id: 8, phone_number: "+92-322-7778899", name: "Sana Malik", preferred_language: "Urdu", last_location: "F-8, Islamabad", created_at: "2026-02-24T08:45:00Z" },
]

export const calls: Call[] = [
  { id: 1, caller_id: 1, session_id: "sess_001", status: "completed", call_type: "complaint", started_at: "2026-02-24T08:12:00Z", ended_at: "2026-02-24T08:18:30Z" },
  { id: 2, caller_id: 2, session_id: "sess_002", status: "active", call_type: "complaint", started_at: "2026-02-24T09:05:00Z", ended_at: null },
  { id: 3, caller_id: 3, session_id: "sess_003", status: "completed", call_type: "inquiry", started_at: "2026-02-24T09:30:00Z", ended_at: "2026-02-24T09:35:45Z" },
  { id: 4, caller_id: 4, session_id: "sess_004", status: "transferred", call_type: "emergency", started_at: "2026-02-24T10:00:00Z", ended_at: "2026-02-24T10:02:15Z" },
  { id: 5, caller_id: 5, session_id: "sess_005", status: "active", call_type: "complaint", started_at: "2026-02-24T10:15:00Z", ended_at: null },
  { id: 6, caller_id: 6, session_id: "sess_006", status: "dropped", call_type: "complaint", started_at: "2026-02-24T10:30:00Z", ended_at: "2026-02-24T10:31:00Z" },
  { id: 7, caller_id: 7, session_id: "sess_007", status: "active", call_type: "complaint", started_at: "2026-02-24T10:45:00Z", ended_at: null },
  { id: 8, caller_id: 8, session_id: "sess_008", status: "completed", call_type: "inquiry", started_at: "2026-02-24T11:00:00Z", ended_at: "2026-02-24T11:08:00Z" },
]

export const transcripts: Transcript[] = [
  { id: 1, call_id: 2, speaker_type: "bot", audio_url: "/audio/greeting.mp3", text_content: "Assalam-o-Alaikum! Main apki kya madad kar sakta hoon?", sentiment_score: 0.8, created_at: "2026-02-24T09:05:00Z" },
  { id: 2, call_id: 2, speaker_type: "caller", audio_url: "/audio/caller_1.mp3", text_content: "Hamari gali mein paani ka pipe toot gaya hai, pani barbaad ho raha hai", sentiment_score: -0.3, created_at: "2026-02-24T09:05:15Z" },
  { id: 3, call_id: 2, speaker_type: "bot", audio_url: "/audio/response_1.mp3", text_content: "Main samajh gaya. Aap ka masla paani ke pipe se mutaaliq hai. Kya aap apna naam aur location bata sakte hain?", sentiment_score: 0.7, created_at: "2026-02-24T09:05:30Z" },
  { id: 4, call_id: 2, speaker_type: "caller", audio_url: "/audio/caller_2.mp3", text_content: "Mera naam Fatima hai, main Saddar Karachi mein rehti hoon", sentiment_score: 0.1, created_at: "2026-02-24T09:05:45Z" },
  { id: 5, call_id: 5, speaker_type: "bot", audio_url: "/audio/greeting_2.mp3", text_content: "Assalam-o-Alaikum! Main apki kya madad kar sakta hoon?", sentiment_score: 0.8, created_at: "2026-02-24T10:15:00Z" },
  { id: 6, call_id: 5, speaker_type: "caller", audio_url: "/audio/caller_3.mp3", text_content: "Bus number 42 roz late aati hai, hum office late pohanch te hain", sentiment_score: -0.5, created_at: "2026-02-24T10:15:20Z" },
  { id: 7, call_id: 5, speaker_type: "bot", audio_url: "/audio/response_2.mp3", text_content: "Main aap ki shikayat bus route number 42 ke baare mein darj kar raha hoon. Kya aap mujhe apna naam bata sakte hain?", sentiment_score: 0.6, created_at: "2026-02-24T10:15:40Z" },
  { id: 8, call_id: 7, speaker_type: "bot", audio_url: "/audio/greeting_3.mp3", text_content: "Assalam-o-Alaikum! Main apki kya madad kar sakta hoon?", sentiment_score: 0.8, created_at: "2026-02-24T10:45:00Z" },
  { id: 9, call_id: 7, speaker_type: "caller", audio_url: "/audio/caller_4.mp3", text_content: "DHA phase 5 mein street lights kharab hain, raat ko andhera ho jata hai", sentiment_score: -0.4, created_at: "2026-02-24T10:45:15Z" },
  { id: 10, call_id: 7, speaker_type: "bot", audio_url: "/audio/response_3.mp3", text_content: "Main ne note kar liya. Bijli ke masle ki shikayat darj ho rahi hai. Zara apna naam aur exact location batayein?", sentiment_score: 0.6, created_at: "2026-02-24T10:45:30Z" },
  { id: 11, call_id: 4, speaker_type: "bot", audio_url: "/audio/emergency_greet.mp3", text_content: "Assalam-o-Alaikum! Main apki kya madad kar sakta hoon?", sentiment_score: 0.8, created_at: "2026-02-24T10:00:00Z" },
  { id: 12, call_id: 4, speaker_type: "caller", audio_url: "/audio/emergency_call.mp3", text_content: "Gas leak hai! Bahut tez boo aa rahi hai ghar mein, please jaldi madad bhejein!", sentiment_score: -0.9, created_at: "2026-02-24T10:00:10Z" },
  { id: 13, call_id: 4, speaker_type: "agent", audio_url: "/audio/agent_response.mp3", text_content: "Aap ki call emergency team ko transfer ki ja rahi hai. Ghabrayein nahi, madad aa rahi hai.", sentiment_score: 0.5, created_at: "2026-02-24T10:00:25Z" },
]

export const tickets: Ticket[] = [
  { id: 1, call_id: 1, triage_engine_id: "triage_v2.1", status: "resolved", priority: "medium", category: "maintenance", description: "Road pothole near Gulberg Main Blvd causing traffic issues", assigned_agent_id: 101, created_at: "2026-02-24T08:18:30Z" },
  { id: 2, call_id: 2, triage_engine_id: "triage_v2.1", status: "in_progress", priority: "high", category: "water", description: "Broken water pipe in Saddar area, water wastage reported", assigned_agent_id: 102, created_at: "2026-02-24T09:06:00Z" },
  { id: 3, call_id: 3, triage_engine_id: "triage_v2.1", status: "resolved", priority: "low", category: "bus_route", description: "Inquiry about bus route 15 schedule changes", assigned_agent_id: null, created_at: "2026-02-24T09:35:45Z" },
  { id: 4, call_id: 4, triage_engine_id: "triage_v2.1", status: "escalated", priority: "emergency", category: "other", description: "Gas leak reported in Clifton - immediate response required", assigned_agent_id: 103, created_at: "2026-02-24T10:00:30Z" },
  { id: 5, call_id: 5, triage_engine_id: "triage_v2.1", status: "backlog", priority: "medium", category: "bus_route", description: "Bus 42 consistently late on Model Town route", assigned_agent_id: null, created_at: "2026-02-24T10:16:00Z" },
  { id: 6, call_id: 6, triage_engine_id: "triage_v2.1", status: "backlog", priority: "medium", category: "sanitation", description: "Garbage not collected in Hyderabad sector 7 for 3 days", assigned_agent_id: null, created_at: "2026-02-24T10:31:00Z" },
  { id: 7, call_id: 7, triage_engine_id: "triage_v2.1", status: "in_progress", priority: "high", category: "electricity", description: "Street lights not working in DHA Phase 5, safety concern at night", assigned_agent_id: 104, created_at: "2026-02-24T10:46:00Z" },
  { id: 8, call_id: 8, triage_engine_id: "triage_v2.1", status: "resolved", priority: "low", category: "bus_route", description: "Inquiry about new metro bus route from F-8 to Blue Area", assigned_agent_id: null, created_at: "2026-02-24T11:08:00Z" },
]

export const maintenanceRoutes: MaintenanceRoute[] = [
  { id: 1, area_name: "Gulberg Main Blvd", status: "active", scheduled_date: "2026-02-25" },
  { id: 2, area_name: "Saddar Water Line", status: "active", scheduled_date: "2026-02-24" },
  { id: 3, area_name: "Blue Area Sewer", status: "pending", scheduled_date: "2026-02-26" },
  { id: 4, area_name: "Clifton Gas Line", status: "active", scheduled_date: "2026-02-24" },
  { id: 5, area_name: "Model Town Roads", status: "pending", scheduled_date: "2026-02-27" },
  { id: 6, area_name: "DHA Street Lights", status: "pending", scheduled_date: "2026-02-28" },
]

export const outboundFollowups: OutboundFollowup[] = [
  { id: 1, original_call_id: 6, status: "pending", retry_count: 0, created_at: "2026-02-24T10:32:00Z" },
  { id: 2, original_call_id: 1, status: "completed", retry_count: 1, created_at: "2026-02-24T09:00:00Z" },
  { id: 3, original_call_id: 3, status: "called", retry_count: 1, created_at: "2026-02-24T10:00:00Z" },
  { id: 4, original_call_id: 4, status: "called", retry_count: 0, created_at: "2026-02-24T10:05:00Z" },
]

// Helper to get caller by ID
export function getCallerForCall(callId: number): Caller | undefined {
  const call = calls.find(c => c.id === callId)
  if (!call) return undefined
  return callers.find(c => c.id === call.caller_id)
}

// Stats
export const stats = {
  totalCalls: calls.length,
  activeCalls: calls.filter(c => c.status === "active").length,
  resolvedToday: tickets.filter(t => t.status === "resolved").length,
  pendingTickets: tickets.filter(t => t.status === "backlog" || t.status === "in_progress").length,
  emergencyCount: tickets.filter(t => t.priority === "emergency").length,
  avgSentiment: transcripts.reduce((sum, t) => sum + t.sentiment_score, 0) / transcripts.length,
  callsPerHour: [
    { hour: "06:00", count: 2 },
    { hour: "07:00", count: 5 },
    { hour: "08:00", count: 8 },
    { hour: "09:00", count: 12 },
    { hour: "10:00", count: 15 },
    { hour: "11:00", count: 10 },
    { hour: "12:00", count: 7 },
    { hour: "13:00", count: 4 },
    { hour: "14:00", count: 6 },
    { hour: "15:00", count: 9 },
    { hour: "16:00", count: 11 },
    { hour: "17:00", count: 8 },
  ],
  categoryBreakdown: [
    { name: "Water", value: 2, fill: "var(--color-chart-1)" },
    { name: "Bus Route", value: 3, fill: "var(--color-chart-2)" },
    { name: "Electricity", value: 1, fill: "var(--color-chart-3)" },
    { name: "Maintenance", value: 1, fill: "var(--color-chart-4)" },
    { name: "Sanitation", value: 1, fill: "var(--color-chart-5)" },
  ],
  priorityBreakdown: [
    { name: "Low", value: 2, fill: "var(--color-muted-foreground)" },
    { name: "Medium", value: 3, fill: "var(--color-chart-2)" },
    { name: "High", value: 2, fill: "var(--color-chart-4)" },
    { name: "Emergency", value: 1, fill: "var(--color-emergency)" },
  ],
}
