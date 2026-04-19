/*
  # Add price_per_gram to profiles

  ## Summary
  Adds a nullable numeric field `price_per_gram` to the `profiles` table.
  This allows executors to specify their price per gram of printed material.

  ## Changes
  - `profiles`: new column `price_per_gram` (numeric, nullable) — executor's price per gram in UAH
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'price_per_gram'
  ) THEN
    ALTER TABLE profiles ADD COLUMN price_per_gram numeric(10,2) DEFAULT NULL;
  END IF;
END $$;
