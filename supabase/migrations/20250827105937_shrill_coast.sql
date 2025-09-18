/*
  # Create Form Templates and Filled Forms Tables

  1. New Tables
    - `form_templates`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `description` (text)
      - `file_url` (text, required) - URL to the template file in storage
      - `file_type` (text) - MIME type of the file
      - `file_size` (integer) - Size of the file in bytes
      - `created_by` (uuid, foreign key to auth.users)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `filled_forms`
      - `id` (uuid, primary key)
      - `template_id` (uuid, foreign key to form_templates)
      - `contact_id` (uuid, foreign key to contacts)
      - `filled_data` (jsonb) - The form field data
      - `generated_pdf_url` (text) - URL to the generated PDF
      - `created_by` (uuid, foreign key to auth.users)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Storage
    - Create storage bucket for form templates

  3. Security
    - Enable RLS on all new tables
    - Add policies for authenticated users to manage their own data
    - Add storage policies for form templates
*/

-- Create form_templates table
CREATE TABLE IF NOT EXISTS form_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  file_url text NOT NULL,
  file_type text,
  file_size integer,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create filled_forms table
CREATE TABLE IF NOT EXISTS filled_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid REFERENCES form_templates(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  filled_data jsonb,
  generated_pdf_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE form_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE filled_forms ENABLE ROW LEVEL SECURITY;

-- Create policies for form_templates
CREATE POLICY "Users can view all form templates"
  ON form_templates
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own form templates"
  ON form_templates
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own form templates"
  ON form_templates
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own form templates"
  ON form_templates
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create policies for filled_forms
CREATE POLICY "Users can view filled forms for their contacts"
  ON filled_forms
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = created_by OR
    EXISTS (
      SELECT 1 FROM contacts 
      WHERE contacts.id = filled_forms.contact_id 
      AND contacts.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can insert filled forms"
  ON filled_forms
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own filled forms"
  ON filled_forms
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own filled forms"
  ON filled_forms
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create storage bucket for form templates
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'form-templates', 
  'form-templates', 
  true,
  52428800, -- 50MB limit
  ARRAY[
    'application/pdf',
    'application/octet-stream', -- For .accord files
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for form templates storage
CREATE POLICY "Authenticated users can upload form templates"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'form-templates');

CREATE POLICY "Authenticated users can view form templates"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'form-templates');

CREATE POLICY "Users can delete their own form templates"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'form-templates' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_form_templates_updated_at
  BEFORE UPDATE ON form_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_filled_forms_updated_at
  BEFORE UPDATE ON filled_forms
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();