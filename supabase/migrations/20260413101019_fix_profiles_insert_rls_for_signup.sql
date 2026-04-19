/*
  # Fix profiles INSERT RLS policy for signup flow

  ## Problem
  During registration (signUp), the client tries to INSERT a profile row.
  Supabase's signUp returns a user+session, but the INSERT policy only allows
  `authenticated` role. In some timing scenarios the JWT hasn't propagated yet,
  causing a 403 RLS violation.

  ## Fix
  Drop the existing INSERT policy and recreate it allowing both `anon` and
  `authenticated` roles, still enforcing that the inserted `id` matches `auth.uid()`.
  This is safe because auth.uid() is set by Supabase from the JWT — anonymous
  users who just registered will have a valid uid in their session token.
*/

DROP POLICY IF EXISTS "Користувачі можуть створювати сві" ON public.profiles;

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO anon, authenticated
  WITH CHECK (id = (SELECT auth.uid()));
