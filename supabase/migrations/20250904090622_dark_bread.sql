/*
  # Add user avatar and chat group support

  1. User Profile Enhancements
    - Add `avatar_url` column to users table for profile photos
    - Add `is_online` column for online status tracking
    - Add `last_seen` column for activity tracking

  2. Chat Groups Support
    - Create `chat_groups` table for group conversations
    - Create `chat_group_members` table for group membership
    - Add `group_id` column to text_messages for group message support

  3. Enhanced Message Features
    - Add `message_type` column to distinguish between direct and group messages
    - Add `reply_to_message_id` for message threading (future feature)
*/

-- Add avatar and online status to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE users ADD COLUMN avatar_url text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'is_online'
  ) THEN
    ALTER TABLE users ADD COLUMN is_online boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'last_seen'
  ) THEN
    ALTER TABLE users ADD COLUMN last_seen timestamptz DEFAULT now();
  END IF;
END $$;

-- Create chat groups table
CREATE TABLE IF NOT EXISTS chat_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  avatar_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE chat_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view groups they are members of"
  ON chat_groups
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM chat_group_members 
      WHERE chat_group_members.group_id = chat_groups.id 
      AND chat_group_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create chat groups"
  ON chat_groups
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Group creators can update their groups"
  ON chat_groups
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create chat group members table
CREATE TABLE IF NOT EXISTS chat_group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES chat_groups(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role text DEFAULT 'member',
  joined_at timestamptz DEFAULT now(),
  UNIQUE(group_id, user_id)
);

ALTER TABLE chat_group_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view group memberships for their groups"
  ON chat_group_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM chat_group_members cgm 
      WHERE cgm.group_id = chat_group_members.group_id 
      AND cgm.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join groups they have access to"
  ON chat_group_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM chat_groups 
      WHERE chat_groups.id = group_id 
      AND chat_groups.created_by = auth.uid()
    )
  );

-- Add group support to text_messages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'text_messages' AND column_name = 'group_id'
  ) THEN
    ALTER TABLE text_messages ADD COLUMN group_id uuid REFERENCES chat_groups(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'text_messages' AND column_name = 'message_type'
  ) THEN
    ALTER TABLE text_messages ADD COLUMN message_type text DEFAULT 'direct';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'text_messages' AND column_name = 'reply_to_message_id'
  ) THEN
    ALTER TABLE text_messages ADD COLUMN reply_to_message_id uuid REFERENCES text_messages(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Update text_messages RLS policies to support groups
DROP POLICY IF EXISTS "Users can view their own text messages" ON text_messages;

CREATE POLICY "Users can view their own text messages and group messages"
  ON text_messages
  FOR SELECT
  TO authenticated
  USING (
    (sender_id = auth.uid()) OR 
    (recipient_id = auth.uid()) OR 
    (EXISTS ( SELECT 1 FROM contacts WHERE ((contacts.id = text_messages.contact_id) AND (contacts.created_by = auth.uid())))) OR
    (group_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM chat_group_members 
      WHERE chat_group_members.group_id = text_messages.group_id 
      AND chat_group_members.user_id = auth.uid()
    ))
  );

-- Create trigger for updating updated_at on chat_groups
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers
    WHERE trigger_name = 'update_chat_groups_updated_at'
  ) THEN
    CREATE TRIGGER update_chat_groups_updated_at
      BEFORE UPDATE ON chat_groups
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;