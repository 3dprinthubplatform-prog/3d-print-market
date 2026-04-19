/*
  # Add views_count and taken status to orders

  ## Summary
  Adds order view tracking and a new "taken" status for when an executor clicks "take order".

  ## Changes

  ### orders table
  - `views_count` (integer, default 0) - tracks how many times the order was viewed
  - New status value 'taken' added to allow executors to directly take an order

  ## Notes
  - views_count is incremented via a dedicated RPC function to avoid RLS issues
  - The 'taken' status means an executor has accepted the order directly (without proposal flow)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'views_count'
  ) THEN
    ALTER TABLE orders ADD COLUMN views_count integer NOT NULL DEFAULT 0;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION increment_order_views(order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE orders SET views_count = views_count + 1 WHERE id = order_id;
END;
$$;
