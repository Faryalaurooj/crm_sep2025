/*
  # Create storage bucket for filled Accord form PDFs

  1. New Storage Bucket
    - `filled-forms-pdfs` bucket for storing generated Accord form PDFs
    - Public access for viewing documents
    - File size limit of 50MB
    - PDF MIME type allowed

  2. Security
    - Enable RLS policies for storage bucket access
    - Allow authenticated users to upload PDFs
    - Allow authenticated users to view PDFs
    - Allow authenticated users to delete their own PDFs
*/

-- Create storage bucket for filled form PDFs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'filled-forms-pdfs', 
  'filled-forms-pdfs', 
  true,
  52428800, -- 50MB limit
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for filled forms PDFs storage
CREATE POLICY "Authenticated users can upload filled form PDFs"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'filled-forms-pdfs');

CREATE POLICY "Authenticated users can view filled form PDFs"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'filled-forms-pdfs');

CREATE POLICY "Users can delete their own filled form PDFs"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'filled-forms-pdfs' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own filled form PDFs"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'filled-forms-pdfs' AND auth.uid()::text = (storage.foldername(name))[1]);