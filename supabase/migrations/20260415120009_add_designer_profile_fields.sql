/*
  # Add Designer Profile Fields

  ## Summary
  Adds new columns to the `profiles` table specifically for users with the `designer` role.
  These fields allow designers to showcase their skills, experience, and portfolio.

  ## New Columns Added to `profiles`
  - `designer_bio` (text) — Designer's professional description/bio
  - `specialization` (text[]) — List of design specializations (e.g. 3D modeling, product design)
  - `software_tools` (text[]) — Design software the designer uses (e.g. Blender, Fusion 360)
  - `experience_years` (integer) — Years of professional experience
  - `designer_price` (numeric) — Hourly or per-project rate set by the designer
  - `portfolio_images` (text[]) — Array of image URLs for portfolio showcase

  ## Notes
  - Uses IF NOT EXISTS checks to be safe for re-runs
  - No existing columns are modified
  - No RLS changes — existing profile RLS policies already cover these new columns
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'designer_bio'
  ) THEN
    ALTER TABLE profiles ADD COLUMN designer_bio text DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'specialization'
  ) THEN
    ALTER TABLE profiles ADD COLUMN specialization text[] DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'software_tools'
  ) THEN
    ALTER TABLE profiles ADD COLUMN software_tools text[] DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'experience_years'
  ) THEN
    ALTER TABLE profiles ADD COLUMN experience_years integer DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'designer_price'
  ) THEN
    ALTER TABLE profiles ADD COLUMN designer_price numeric DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'portfolio_images'
  ) THEN
    ALTER TABLE profiles ADD COLUMN portfolio_images text[] DEFAULT NULL;
  END IF;
END $$;
