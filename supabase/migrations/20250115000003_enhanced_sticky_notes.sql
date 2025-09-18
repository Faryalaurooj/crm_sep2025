-- Enhanced Sticky Notes Migration
-- This migration creates tables for Microsoft-style sticky notes with color coding, images, emojis, and contact associations

-- Create enhanced sticky_notes table
CREATE TABLE IF NOT EXISTS sticky_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT,
  content TEXT NOT NULL,
  color VARCHAR(20) DEFAULT 'yellow' CHECK (color IN ('yellow', 'pink', 'green', 'blue', 'purple', 'orange', 'red', 'gray')),
  x_position INTEGER DEFAULT 100,
  y_position INTEGER DEFAULT 100,
  width INTEGER DEFAULT 250,
  height INTEGER DEFAULT 200,
  z_index INTEGER DEFAULT 1,
  is_pinned BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sticky_note_images table for image attachments
CREATE TABLE IF NOT EXISTS sticky_note_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sticky_note_id UUID REFERENCES sticky_notes(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_name TEXT,
  image_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sticky_note_contacts table for contact associations
CREATE TABLE IF NOT EXISTS sticky_note_contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sticky_note_id UUID REFERENCES sticky_notes(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(sticky_note_id, contact_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_sticky_notes_created_by ON sticky_notes(created_by);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_color ON sticky_notes(color);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_position ON sticky_notes(x_position, y_position);
CREATE INDEX IF NOT EXISTS idx_sticky_note_images_note_id ON sticky_note_images(sticky_note_id);
CREATE INDEX IF NOT EXISTS idx_sticky_note_contacts_note_id ON sticky_note_contacts(sticky_note_id);
CREATE INDEX IF NOT EXISTS idx_sticky_note_contacts_contact_id ON sticky_note_contacts(contact_id);

-- Enable Row Level Security
ALTER TABLE sticky_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sticky_note_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE sticky_note_contacts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for sticky_notes
CREATE POLICY "Users can view their own sticky notes" ON sticky_notes
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can insert their own sticky notes" ON sticky_notes
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own sticky notes" ON sticky_notes
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own sticky notes" ON sticky_notes
  FOR DELETE USING (auth.uid() = created_by);

-- Create RLS policies for sticky_note_images
CREATE POLICY "Users can view images of their sticky notes" ON sticky_note_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_images.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can insert images to their sticky notes" ON sticky_note_images
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_images.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can update images of their sticky notes" ON sticky_note_images
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_images.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete images of their sticky notes" ON sticky_note_images
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_images.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

-- Create RLS policies for sticky_note_contacts
CREATE POLICY "Users can view contact associations of their sticky notes" ON sticky_note_contacts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_contacts.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can insert contact associations to their sticky notes" ON sticky_note_contacts
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_contacts.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can update contact associations of their sticky notes" ON sticky_note_contacts
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_contacts.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete contact associations of their sticky notes" ON sticky_note_contacts
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM sticky_notes 
      WHERE sticky_notes.id = sticky_note_contacts.sticky_note_id 
      AND sticky_notes.created_by = auth.uid()
    )
  );

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_sticky_notes_updated_at 
  BEFORE UPDATE ON sticky_notes 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample sticky notes for testing
INSERT INTO sticky_notes (title, content, color, x_position, y_position, created_by) VALUES
('Welcome Note', 'Welcome to your CRM! 🎉 This is your first sticky note. You can drag it around, change its color, and associate it with contacts.', 'yellow', 100, 100, auth.uid()),
('Quick Tips', '💡 Quick tips:\n• Drag notes to move them\n• Click edit to modify content\n• Use different colors for organization\n• Associate with contacts for context', 'green', 400, 150, auth.uid()),
('Meeting Notes', '📅 Meeting with client tomorrow\n• Review proposal\n• Discuss timeline\n• Finalize budget', 'blue', 200, 300, auth.uid())
ON CONFLICT DO NOTHING;
