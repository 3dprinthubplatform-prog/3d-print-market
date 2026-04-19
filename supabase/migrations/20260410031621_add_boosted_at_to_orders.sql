/*
  # Add boosted_at to orders

  Adds a `boosted_at` timestamp column to the orders table so customers
  can "boost" their order to appear at the top of the orders listing.

  1. Changes
    - `orders.boosted_at` (timestamptz, nullable) — set when order is boosted
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'boosted_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN boosted_at timestamptz DEFAULT NULL;
  END IF;
END $$;
