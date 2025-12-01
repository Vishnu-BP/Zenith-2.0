-- ZENITH Documents Module Tables & Storage
-- documents, document_folders, storage bucket policies

-- =============================================================================
-- DOCUMENT FOLDERS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS document_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#3B82F6',
  icon TEXT DEFAULT 'Folder',
  parent_folder_id UUID REFERENCES document_folders(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_document_folders_user ON document_folders(user_id);
CREATE INDEX IF NOT EXISTS idx_document_folders_parent ON document_folders(parent_folder_id);

-- =============================================================================
-- DOCUMENTS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'other',
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT,
  file_size_bytes INTEGER,
  mime_type TEXT,
  folder_id UUID REFERENCES document_folders(id) ON DELETE SET NULL,
  tags TEXT[],
  is_favorite BOOLEAN DEFAULT false,
  is_archived BOOLEAN DEFAULT false,
  expiry_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_documents_user ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);
CREATE INDEX IF NOT EXISTS idx_documents_folder ON documents(folder_id);
CREATE INDEX IF NOT EXISTS idx_documents_favorite ON documents(is_favorite) WHERE is_favorite = true;
CREATE INDEX IF NOT EXISTS idx_documents_archived ON documents(is_archived);

-- =============================================================================
-- STORAGE BUCKET SETUP
-- Run this in Supabase SQL Editor
-- =============================================================================

-- Create the documents storage bucket (if it doesn't exist)
-- Note: This may need to be done via Supabase Dashboard > Storage > New Bucket
-- Bucket name: documents
-- Public: true (for easy file access)

-- =============================================================================
-- STORAGE POLICIES FOR "documents" BUCKET
-- These allow public read/write since this is a single-user app
-- Run these in Supabase SQL Editor
-- =============================================================================

-- Allow anyone to upload files (single-user app, no auth)
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'documents');

-- Allow anyone to read files
CREATE POLICY "Allow public reads" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'documents');

-- Allow anyone to update files
CREATE POLICY "Allow public updates" ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'documents');

-- Allow anyone to delete files
CREATE POLICY "Allow public deletes" ON storage.objects
  FOR DELETE
  USING (bucket_id = 'documents');

-- =============================================================================
-- ALTERNATIVE: If the above policies fail, try these simpler ones
-- =============================================================================
-- DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
-- DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
-- DROP POLICY IF EXISTS "Allow public updates" ON storage.objects;
-- DROP POLICY IF EXISTS "Allow public deletes" ON storage.objects;
--
-- CREATE POLICY "Public Access" ON storage.objects
--   FOR ALL
--   USING (bucket_id = 'documents')
--   WITH CHECK (bucket_id = 'documents');
