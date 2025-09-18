-- Create notepad_entries table for CRM Notepad/Whiteboard feature
-- This table stores rich text notes and whiteboard entries linked to contacts

CREATE TABLE IF NOT EXISTS notepad_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE notepad_entries ENABLE ROW LEVEL SECURITY;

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

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_notepad_entries_updated_at()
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

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_notepad_entries_contact_id ON notepad_entries(contact_id);
CREATE INDEX IF NOT EXISTS idx_notepad_entries_created_by ON notepad_entries(created_by);
CREATE INDEX IF NOT EXISTS idx_notepad_entries_created_at ON notepad_entries(created_at DESC);

