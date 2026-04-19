/*
  # Add phone login and password setup tracking

  1. Changes
    - Add `phone_login` column to profiles: stores the phone number used as login identifier
    - Add `has_set_password` column to profiles: tracks whether user has set a real password
    - These fields support the new phone-based registration flow where users register
      with just their data (no password required upfront) and set a password later in dashboard

  2. Notes
    - phone_login stores the normalized phone number used as the login
    - has_set_password defaults to false, becomes true when user sets a password in dashboard
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'phone_login'
  ) THEN
    ALTER TABLE profiles ADD COLUMN phone_login text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'has_set_password'
  ) THEN
    ALTER TABLE profiles ADD COLUMN has_set_password boolean DEFAULT false;
  END IF;
END $$;
