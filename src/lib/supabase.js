// The one place the browser connects to Supabase.
//
// Only the project URL and the PUBLISHABLE key are used here. Both are designed to be public: what a visitor can
// actually do is decided by the database's Row Level Security rules, not by hiding the key. The secret
// (service-role) key must never appear in browser code, and readSupabaseConfig() refuses it.
import { createClient } from '@supabase/supabase-js'
import { readSupabaseConfig } from './supabaseConfig'

const config = readSupabaseConfig(import.meta.env)

/** True when a project URL and publishable key are present and look safe. */
export const isSupabaseConfigured = config.configured

/** A human-readable reason when the settings exist but are wrong, otherwise null. */
export const supabaseConfigProblem = config.problem ?? null

/** The Supabase client, or null while no project is connected. Always check `isSupabaseConfigured` first. */
export const supabase = config.configured
  ? createClient(config.url, config.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null
