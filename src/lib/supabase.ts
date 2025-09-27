import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database types
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin' | 'teacher';
  face_encoding?: string;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  user_id: string;
  session_id: string;
  check_in_time: string;
  check_out_time?: string;
  method: 'facial' | 'qr' | 'nfc' | 'manual';
  location_verified: boolean;
  coordinates?: { lat: number; lng: number };
  status: 'present' | 'late' | 'absent';
  created_at: string;
}

export interface Session {
  id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location: string;
  geofence_radius: number;
  coordinates: { lat: number; lng: number };
  qr_code?: string;
  created_by: string;
  created_at: string;
}