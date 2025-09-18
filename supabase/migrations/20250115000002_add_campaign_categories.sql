-- Add category field to email_templates table
-- This allows users to organize their email templates by category

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_templates' AND column_name = 'category'
  ) THEN
    ALTER TABLE email_templates ADD COLUMN category text DEFAULT 'MY TEMPLATES';
  END IF;
END $$;

-- Add category field to text_campaigns table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'text_campaigns' AND column_name = 'category'
  ) THEN
    ALTER TABLE text_campaigns ADD COLUMN category text DEFAULT 'Onboarding';
  END IF;
END $$;

-- Add title field to social_media_posts table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'social_media_posts' AND column_name = 'title'
  ) THEN
    ALTER TABLE social_media_posts ADD COLUMN title text;
  END IF;
END $$;

-- Add category field to social_media_posts table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'social_media_posts' AND column_name = 'category'
  ) THEN
    ALTER TABLE social_media_posts ADD COLUMN category text DEFAULT 'General';
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_email_templates_category ON email_templates(category);
CREATE INDEX IF NOT EXISTS idx_text_campaigns_category ON text_campaigns(category);
CREATE INDEX IF NOT EXISTS idx_social_media_posts_category ON social_media_posts(category);
CREATE INDEX IF NOT EXISTS idx_social_media_posts_title ON social_media_posts(title);

