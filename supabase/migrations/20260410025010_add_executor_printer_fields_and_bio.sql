/*
  # Add executor printer fields, bio, telegram, and avatar

  1. Changes to `profiles` table
    - `bio` (text) — short profile description
    - `telegram` (text) — telegram handle
    - `avatar_url` (text) — URL of uploaded avatar image
    - `printer_models` (text[]) — list of printer model names
    - `printer_count` (integer) — number of printers
    - `max_print_size` (text) — max printable size e.g. "300x300x400 mm"
    - `supported_materials` (text[]) — all materials the executor can print with

  2. Notes
    - All columns added with IF NOT EXISTS pattern via DO block
    - No data loss
    - No RLS changes needed (existing policies cover these columns)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'bio'
  ) THEN
    ALTER TABLE profiles ADD COLUMN bio text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'telegram'
  ) THEN
    ALTER TABLE profiles ADD COLUMN telegram text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN avatar_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'printer_models'
  ) THEN
    ALTER TABLE profiles ADD COLUMN printer_models text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'printer_count'
  ) THEN
    ALTER TABLE profiles ADD COLUMN printer_count integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'max_print_size'
  ) THEN
    ALTER TABLE profiles ADD COLUMN max_print_size text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'supported_materials'
  ) THEN
    ALTER TABLE profiles ADD COLUMN supported_materials text[] DEFAULT '{}';
  END IF;
END $$;
