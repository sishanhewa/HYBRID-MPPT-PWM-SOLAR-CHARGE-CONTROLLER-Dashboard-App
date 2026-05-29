import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { TelemetryData, DeviceSettings } from './mpptService';

export const URL_KEY = "mppt-supabase-url";
export const ANON_KEY = "mppt-supabase-key";

/** Get stored Supabase credentials */
export function getSupabaseConfig() {
  return {
    url: localStorage.getItem(URL_KEY) || "https://ynqmhkdnfhuqcoclwpbp.supabase.co",
    key: localStorage.getItem(ANON_KEY) || "sb_publishable_RhE5ukPZn4C2EPVc1ApndA_HIQjtbBk"
  };
}

/** Save Supabase credentials */
export function setSupabaseConfig(url: string, key: string) {
  localStorage.setItem(URL_KEY, url.trim());
  localStorage.setItem(ANON_KEY, key.trim());
}

/** Clear Supabase credentials */
export function clearSupabaseConfig() {
  localStorage.removeItem(URL_KEY);
  localStorage.removeItem(ANON_KEY);
}

/** 
 * Create a new Supabase client instance dynamically from stored credentials.
 * Returns null if credentials are not configured.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return null;
  
  try {
    return createClient(url, key);
  } catch (e) {
    console.error("Invalid Supabase configuration", e);
    return null;
  }
}
