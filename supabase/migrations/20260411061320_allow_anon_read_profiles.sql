/*
  # Allow anonymous users to read profiles

  The existing SELECT policy only allowed authenticated users to read profiles,
  which meant unauthenticated visitors could not see early access counts.

  This migration drops the existing SELECT policy and recreates it to allow
  both authenticated and anonymous (anon) users to read profiles.
*/

DROP POLICY IF EXISTS "Всі можуть читати профілі" ON profiles;

CREATE POLICY "Всі можуть читати профілі"
  ON profiles
  FOR SELECT
  TO authenticated, anon
  USING (true);
