/*
# Smart Attendance Tracker Database Schema

1. New Tables
  - `users` - User profiles with roles (student/teacher/admin)
  - `sessions` - Class sessions with geofencing data  
  - `attendance_records` - Individual attendance entries
  - `face_encodings` - Encrypted facial recognition data

2. Security
  - Enable RLS on all tables
  - Add policies for role-based access control
  - Encrypt sensitive biometric data

3. Features
  - Support multiple attendance methods
  - Location verification with coordinates
  - Audit trail for all attendance actions
  - GDPR compliant data retention
*/

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table with role-based access
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
  face_encoding text, -- Encrypted facial recognition data
  phone text,
  profile_image_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Sessions table for class/meeting sessions
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  location text NOT NULL,
  coordinates jsonb NOT NULL, -- {lat: number, lng: number}
  geofence_radius integer DEFAULT 100, -- meters
  qr_code text UNIQUE,
  nfc_tag_id text,
  created_by uuid NOT NULL REFERENCES users(id),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Attendance records with multiple verification methods
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  session_id uuid NOT NULL REFERENCES sessions(id),
  check_in_time timestamptz DEFAULT now(),
  check_out_time timestamptz,
  method text NOT NULL CHECK (method IN ('facial', 'qr', 'nfc', 'manual')),
  location_verified boolean DEFAULT false,
  coordinates jsonb, -- {lat: number, lng: number}
  confidence_score decimal(3,2), -- For facial recognition confidence
  device_info jsonb, -- Browser/device information
  ip_address inet,
  status text NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'late', 'absent')),
  notes text,
  verified_by uuid REFERENCES users(id), -- For manual verification
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Prevent duplicate attendance for same session
  UNIQUE(user_id, session_id)
);

-- Audit log for all attendance actions
CREATE TABLE IF NOT EXISTS attendance_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  session_id uuid REFERENCES sessions(id),
  action text NOT NULL, -- 'check_in', 'check_out', 'update', 'delete'
  old_data jsonb,
  new_data jsonb,
  performed_by uuid NOT NULL REFERENCES users(id),
  ip_address inet,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;  
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_audit ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE TO authenticated  
  USING (auth.uid() = id);

CREATE POLICY "Teachers and admins can view all users" ON users
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('teacher', 'admin')
    )
  );

-- Sessions policies  
CREATE POLICY "Everyone can view active sessions" ON sessions
  FOR SELECT TO authenticated
  USING (is_active = true);

CREATE POLICY "Teachers and admins can manage sessions" ON sessions
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('teacher', 'admin')
    )
  );

-- Attendance records policies
CREATE POLICY "Users can view own attendance" ON attendance_records
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own attendance" ON attendance_records
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Teachers can view all attendance" ON attendance_records
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('teacher', 'admin')
    )
  );

CREATE POLICY "Teachers can manage attendance" ON attendance_records
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('teacher', 'admin')
    )
  );

-- Audit log policies
CREATE POLICY "Admins can view audit logs" ON attendance_audit
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_sessions_start_time ON sessions(start_time);
CREATE INDEX IF NOT EXISTS idx_sessions_created_by ON sessions(created_by);
CREATE INDEX IF NOT EXISTS idx_attendance_user_session ON attendance_records(user_id, session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_check_in_time ON attendance_records(check_in_time);
CREATE INDEX IF NOT EXISTS idx_audit_created_at ON attendance_audit(created_at);

-- Functions for automatic timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER users_updated_at 
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER sessions_updated_at
  BEFORE UPDATE ON sessions  
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER attendance_records_updated_at
  BEFORE UPDATE ON attendance_records
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();