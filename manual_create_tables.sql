-- Manual SQL script to create tables for Notepad and Sticky Notes
-- Run this in your Supabase SQL editor if migrations aren't working

-- Create notepad_entries table
CREATE TABLE IF NOT EXISTS notepad_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create sticky_notes table
CREATE TABLE IF NOT EXISTS sticky_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text DEFAULT 'Untitled Note',
  content text NOT NULL,
  color text DEFAULT 'yellow',
  position_x integer DEFAULT 0,
  position_y integer DEFAULT 0,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  images text DEFAULT '', -- Comma-separated image URLs
  drawing_data text DEFAULT NULL, -- Base64 encoded drawing data
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE notepad_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE sticky_notes ENABLE ROW LEVEL SECURITY;

-- Create policies for notepad_entries
CREATE POLICY "Users can view notepad entries they have access to"
  ON notepad_entries
  FOR SELECT
  TO authenticated
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM contacts 
      WHERE contacts.id = notepad_entries.contact_id 
      AND contacts.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own notepad entries"
  ON notepad_entries
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own notepad entries"
  ON notepad_entries
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own notepad entries"
  ON notepad_entries
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create policies for sticky_notes
CREATE POLICY "Users can view sticky notes they have access to"
  ON sticky_notes
  FOR SELECT
  TO authenticated
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM contacts 
      WHERE contacts.id = sticky_notes.contact_id 
      AND contacts.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own sticky notes"
  ON sticky_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own sticky notes"
  ON sticky_notes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own sticky notes"
  ON sticky_notes
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_notepad_entries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_sticky_notes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_notepad_entries_updated_at
  BEFORE UPDATE ON notepad_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_notepad_entries_updated_at();

CREATE TRIGGER update_sticky_notes_updated_at
  BEFORE UPDATE ON sticky_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_sticky_notes_updated_at();

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_notepad_entries_contact_id ON notepad_entries(contact_id);
CREATE INDEX IF NOT EXISTS idx_notepad_entries_created_by ON notepad_entries(created_by);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_contact_id ON sticky_notes(contact_id);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_created_by ON sticky_notes(created_by);
