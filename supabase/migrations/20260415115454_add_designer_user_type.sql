/*
  # Add 'designer' user type

  ## Summary
  Adds 'designer' as a valid value for the user_type column in the profiles table.

  ## Changes
  - Drops the existing CHECK constraint on user_type
  - Adds a new CHECK constraint that includes 'designer' alongside existing values
    ('customer', 'executor', 'admin', 'both')

  ## Notes
  - No existing data is modified
  - All existing roles remain unchanged
*/

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;

ALTER TABLE profiles ADD CONSTRAINT profiles_user_type_check
  CHECK (user_type = ANY (ARRAY['customer'::text, 'executor'::text, 'admin'::text, 'both'::text, 'designer'::text]));
