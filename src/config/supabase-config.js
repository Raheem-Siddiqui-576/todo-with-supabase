import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wiscclzdbirelsqsvngc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indpc2NjbHpkYmlyZWxzcXN2bmdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0OTg4ODAsImV4cCI6MjA5NDA3NDg4MH0.nilY7fUKyCRWlyFK_p-y2eJb3NUBnWWBCWhnoGvigCw'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)