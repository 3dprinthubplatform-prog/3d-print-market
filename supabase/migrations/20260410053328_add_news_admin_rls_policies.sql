/*
  # Add admin RLS policies for the news table

  ## Summary
  The news table has RLS enabled but only a SELECT policy for published articles.
  Admins cannot insert, update, or delete news because no such policies exist.

  ## Changes
  1. Add SELECT policy allowing admins to read all news (including drafts)
  2. Add INSERT policy allowing admins to create news
  3. Add UPDATE policy allowing admins to update news
  4. Add DELETE policy allowing admins to delete news

  ## Security
  All write policies are restricted to users whose profile has user_type = 'admin'.
*/

CREATE POLICY "Admins can read all news"
  ON news FOR SELECT
  TO authenticated
  USING (
    status = 'published'
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can insert news"
  ON news FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can update news"
  ON news FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can delete news"
  ON news FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'admin'
    )
  );
