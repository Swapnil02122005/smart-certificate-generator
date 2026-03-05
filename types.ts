export interface User {
  id: number
  name: string
  email: string
  mobile: string | null
  role: "admin" | "user"
  created_at: string
  updated_at: string
}

export interface Candidate {
  id: number
  name: string
  email: string
  mobile: string | null
  event_name: string
  status: "pending" | "generated"
  created_by_admin_id: number | null
  user_id: number | null
  created_at: string
  updated_at: string
}

export interface Template {
  id: number
  name: string
  description: string | null
  layout_key: string
  font_style: string
  primary_color: string
  accent_color: string
  logo_url: string | null
  signature_url: string | null
  is_default: boolean
  created_by_admin_id: number | null
  created_at: string
}

export interface Certificate {
  id: number
  certificate_id: string
  candidate_id: number
  user_id: number | null
  template_id: number
  event_name: string
  candidate_name: string
  issue_date: string
  certificate_data: string | null
  qr_code_data: string | null
  verification_url: string | null
  created_at: string
}

export interface Notification {
  id: number
  certificate_id: number
  recipient_email: string | null
  recipient_mobile: string | null
  type: "email" | "sms"
  status: string
  sent_at: string
}

export interface ActivityLog {
  id: number
  user_id: number
  action: string
  details: string | null
  created_at: string
}

export interface DashboardStats {
  totalCandidates: number
  totalCertificates: number
  totalTemplates: number
  recentActivity: ActivityLog[]
  certificatesByMonth: { month: string; count: number }[]
}
