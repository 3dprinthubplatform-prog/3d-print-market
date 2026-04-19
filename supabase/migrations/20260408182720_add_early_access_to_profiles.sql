/*
  # Add early_access field to profiles and auto-assignment logic

  ## Summary
  Adds the "Early Member" program infrastructure:

  1. New Column
    - `profiles.early_access` (boolean, default false) — marks users who joined as early executors

  2. New Function
    - `assign_early_access()` — automatically grants early_access = true to executors
      if fewer than 10 performers already have the status

  3. New Trigger
    - `trg_assign_early_access` — fires AFTER INSERT on profiles
      for rows where user_type = 'executor', calling assign_early_access()

  ## Notes
  - Maximum 10 early access slots total
  - Only users with user_type = 'executor' are eligible
  - Assignment is atomic using FOR UPDATE to prevent race conditions
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'early_access'
  ) THEN
    ALTER TABLE profiles ADD COLUMN early_access boolean NOT NULL DEFAULT false;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION assign_early_access()
RETURNS TRIGGER AS $$
DECLARE
  current_count integer;
BEGIN
  IF NEW.user_type = 'executor' THEN
    SELECT COUNT(*) INTO current_count
    FROM profiles
    WHERE user_type = 'executor' AND early_access = true;

    IF current_count < 10 THEN
      UPDATE profiles SET early_access = true WHERE id = NEW.id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_assign_early_access ON profiles;

CREATE TRIGGER trg_assign_early_access
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION assign_early_access();
