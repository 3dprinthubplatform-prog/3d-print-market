/*
  # Add storage policies for avatars bucket

  Allows authenticated users to upload and update their own avatars.
  Public read access for all avatars (since bucket is public).
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Avatar upload by owner'
  ) THEN
    CREATE POLICY "Avatar upload by owner"
      ON storage.objects
      FOR INSERT
      TO authenticated
      WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = 'avatars');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Avatar update by owner'
  ) THEN
    CREATE POLICY "Avatar update by owner"
      ON storage.objects
      FOR UPDATE
      TO authenticated
      USING (bucket_id = 'avatars' AND auth.uid()::text = split_part(storage.filename(name), '.', 1));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Avatar public read'
  ) THEN
    CREATE POLICY "Avatar public read"
      ON storage.objects
      FOR SELECT
      TO public
      USING (bucket_id = 'avatars');
  END IF;
END $$;
