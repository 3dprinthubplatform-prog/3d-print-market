/*
  # Add active_role field and support for dual-role users

  ## Summary
  Users can now act as both a customer and an executor simultaneously.
  This migration adds:

  1. New column `active_role` on `profiles`
     - Stores the currently active role: 'customer' or 'executor'
     - Defaults to the existing user_type value for backwards compatibility

  2. Alter `user_type` enum to include 'both'
     - Allows a user to have both customer and executor capabilities
     - Existing values remain unchanged

  ## Changes
  - `profiles.active_role` (text): 'customer' | 'executor', defaults to current user_type
  - `profiles.user_type` now also accepts 'both'
*/

-- Add active_role column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'active_role'
  ) THEN
    ALTER TABLE profiles ADD COLUMN active_role text NOT NULL DEFAULT 'customer';
  END IF;
END $$;

-- Set active_role to match current user_type for existing users
UPDATE profiles
SET active_role = user_type
WHERE active_role = 'customer' AND user_type IN ('executor', 'admin');

-- Alter user_type to allow 'both' by changing the column type
-- First we need to allow the new value in the check constraint or enum
-- Since user_type is a text column with possible check constraint, handle gracefully
DO $$
BEGIN
  -- Try to add 'both' to the enum if it's an enum type
  IF EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'user_type'
  ) THEN
    ALTER TYPE user_type ADD VALUE IF NOT EXISTS 'both';
  END IF;
END $$;
