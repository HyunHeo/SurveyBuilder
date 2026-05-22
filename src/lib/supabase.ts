import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

const isConfigured = url?.startsWith('http');

export const supabase = isConfigured
  ? createClient(url, key)
  : null;

export const supabaseConfigured = isConfigured;
