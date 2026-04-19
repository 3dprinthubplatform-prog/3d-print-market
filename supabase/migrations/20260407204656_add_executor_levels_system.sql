/*
  # Add Executor Levels System

  1. Changes
    - Add `executor_level` column to profiles table to store calculated level
    - Add `commission_rate` column to profiles table to store commission percentage
    - Create function `calculate_executor_level` to determine executor level based on completed orders and rating
    - Create function `update_executor_level` to update executor level and commission rate
    - Create trigger to automatically update executor level when profile is updated

  2. Executor Levels
    - Новачок (Novice): 0-4 completed orders → 12% commission
    - Базовий (Basic): 5-19 completed orders → 10% commission
    - Про (Pro): 20-49 completed orders → 8% commission
    - Топ (Top): 50+ completed orders AND rating ≥ 4.8 → 6% commission

  3. Security
    - Functions are created to maintain data integrity
    - Only executors have level and commission calculations applied
*/

-- Add executor_level and commission_rate columns to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'executor_level'
  ) THEN
    ALTER TABLE profiles ADD COLUMN executor_level text DEFAULT 'Новачок';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'commission_rate'
  ) THEN
    ALTER TABLE profiles ADD COLUMN commission_rate numeric DEFAULT 12;
  END IF;
END $$;

-- Function to calculate executor level based on completed orders and rating
CREATE OR REPLACE FUNCTION calculate_executor_level(
  p_completed_orders integer,
  p_rating numeric
)
RETURNS TABLE (
  level text,
  commission numeric
) AS $$
BEGIN
  -- Top level: 50+ orders and rating >= 4.8
  IF p_completed_orders >= 50 AND p_rating >= 4.8 THEN
    RETURN QUERY SELECT 'Топ'::text, 6::numeric;
  -- Pro level: 20-49 orders
  ELSIF p_completed_orders >= 20 THEN
    RETURN QUERY SELECT 'Про'::text, 8::numeric;
  -- Basic level: 5-19 orders
  ELSIF p_completed_orders >= 5 THEN
    RETURN QUERY SELECT 'Базовий'::text, 10::numeric;
  -- Novice level: 0-4 orders
  ELSE
    RETURN QUERY SELECT 'Новачок'::text, 12::numeric;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update executor level and commission for a profile
CREATE OR REPLACE FUNCTION update_executor_level()
RETURNS TRIGGER AS $$
DECLARE
  v_level text;
  v_commission numeric;
BEGIN
  -- Only update for executors
  IF NEW.user_type = 'executor' THEN
    -- Calculate level and commission
    SELECT level, commission INTO v_level, v_commission
    FROM calculate_executor_level(NEW.completed_orders_count, NEW.rating);
    
    -- Update the profile
    NEW.executor_level := v_level;
    NEW.commission_rate := v_commission;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update executor level
DROP TRIGGER IF EXISTS trigger_update_executor_level ON profiles;
CREATE TRIGGER trigger_update_executor_level
  BEFORE INSERT OR UPDATE OF completed_orders_count, rating, user_type
  ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_executor_level();

-- Update existing executor profiles
UPDATE profiles
SET updated_at = now()
WHERE user_type = 'executor';