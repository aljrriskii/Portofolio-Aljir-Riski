import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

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
