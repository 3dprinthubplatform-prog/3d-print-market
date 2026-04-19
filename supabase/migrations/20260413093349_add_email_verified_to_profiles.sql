/*
  # Add email_verified field to profiles

  1. Changes
    - Add `email_verified` boolean column to profiles table
      - Defaults to `false` for new registrations
      - Existing users get `true` since they registered before email confirmation was required
  2. Notes
    - Existing users are grandfathered in with email_verified = true
    - New registrations start with email_verified = false
    - Will be set to true via Edge Function after confirmation link is clicked
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email_verified'
  ) THEN
    ALTER TABLE profiles ADD COLUMN email_verified boolean NOT NULL DEFAULT false;
    UPDATE profiles SET email_verified = true;
  END IF;
END $$;
