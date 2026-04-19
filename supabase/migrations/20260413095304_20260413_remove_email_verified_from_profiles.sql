/*
  # Remove email_verified column from profiles

  1. Changes
    - Drop `email_verified` column from profiles table
    - This reverts the previous migration that added this column
  2. Notes
    - All users can now sign in without email verification
    - Column is removed safely
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email_verified'
  ) THEN
    ALTER TABLE profiles DROP COLUMN email_verified;
  END IF;
END $$;
