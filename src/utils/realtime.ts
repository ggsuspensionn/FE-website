import { createClient, RealtimeChannel } from "@supabase/supabase-js";


const SUPABASE_URL="https://vtjpfcynbzjvbshnbkvi.supabase.co"
const SUPABASE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0anBmY3luYnpqdmJzaG5ia3ZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzMTA5MjUsImV4cCI6MjA3MDg4NjkyNX0.28kw1meDV_JPG4z92ek24zFzWZ4txRND-UzigfyKHOc"

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Join a room/topic. Can be anything except for 'realtime'.
export const myChannel = supabase.channel("test-channel");
export const getChannel = (): RealtimeChannel => {
  return supabase.channel("test-channel");
};