/*
  # Create PandaDoc documents tracking table

  1. New Tables
    - `pandadoc_documents`
      - `id` (uuid, primary key)
      - `pandadoc_document_id` (text, unique) - PandaDoc's document ID
      - `document_name` (text, required)
      - `template_file_url` (text) - Original template URL
      - `contact_id` (uuid, foreign key to contacts)
      - `status` (text) - 'editing', 'completed', 'signed', 'sent'
      - `completed_pdf_url` (text) - URL to final PDF in Supabase storage
      - `created_by` (uuid, foreign key to auth.users)
      - `created_at` (timestamp)
      - `completed_at` (timestamp)

  2. Security
    - Enable RLS on `pandadoc_documents` table
    - Add policies for authenticated users to manage their documents
*/

CREATE TABLE IF NOT EXISTS pandadoc_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pandadoc_document_id text UNIQUE NOT NULL,
  document_name text NOT NULL,
  template_file_url text,
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  status text DEFAULT 'editing',
  completed_pdf_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE pandadoc_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own PandaDoc documents"
  ON pandadoc_documents
  FOR SELECT
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Users can insert their own PandaDoc documents"
  ON pandadoc_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own PandaDoc documents"
  ON pandadoc_documents
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own PandaDoc documents"
  ON pandadoc_documents
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);