-- Create sticky_notes table for CRM sticky notes feature
-- These notes appear as sticky notes on contact names and persist across sessions

CREATE TABLE IF NOT EXISTS sticky_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  color text DEFAULT 'yellow', -- yellow, pink, blue, green, purple
  position_x integer DEFAULT 0,
  position_y integer DEFAULT 0,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sticky_notes ENABLE ROW LEVEL SECURITY;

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

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_sticky_notes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_sticky_notes_updated_at
  BEFORE UPDATE ON sticky_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_sticky_notes_updated_at();

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_sticky_notes_contact_id ON sticky_notes(contact_id);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_created_by ON sticky_notes(created_by);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_created_at ON sticky_notes(created_at DESC);

