import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface Project {
  id: string
  title: string
  category: string
  description: string | null
  tech_stack: string | null
  demo_url: string | null
  repo_url: string | null
  image_url: string | null
  created_at: string
}

export interface Certificate {
  id: string
  name: string
  issuing_organization: string
  issue_month: string | null
  issue_year: string | null
  expiration_month: string | null
  expiration_year: string | null
  credential_id: string | null
  credential_url: string | null
  image_url: string | null
  created_at: string
}
export interface Experience {
  id: string
  title: string
  organization: string | null
  logo_url: string | null
  period: string
  description: string | null
  tags: string | null
  created_at: string
}

export interface Education {
  id: string
  degree_title: string
  institution: string
  logo_url: string | null
  period: string
  description: string | null
  created_at: string
}


