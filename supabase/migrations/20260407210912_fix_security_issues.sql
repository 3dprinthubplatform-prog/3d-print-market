/*
  # Fix Security and Performance Issues

  1. Performance Improvements
    - Add missing indexes for foreign keys:
      - `orders.selected_executor_id`
      - `reviews.customer_id`
    
  2. RLS Policy Optimization
    - Update all RLS policies to use subquery pattern `(select auth.uid())`
    - This prevents re-evaluation of auth functions for each row
    - Improves query performance at scale
    
  3. Function Security
    - Fix search_path for all functions to prevent security vulnerabilities
    - Set explicit search_path to prevent malicious schema attacks

  4. Index Cleanup
    - Review and optimize unused indexes
*/

-- Add missing indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_orders_selected_executor_id 
  ON orders(selected_executor_id);

CREATE INDEX IF NOT EXISTS idx_reviews_customer_id 
  ON reviews(customer_id);

-- Drop and recreate RLS policies with optimized auth function calls

-- PROFILES TABLE POLICIES
DROP POLICY IF EXISTS "Користувачі можуть оновлювати сві" ON profiles;
CREATE POLICY "Користувачі можуть оновлювати сві"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

DROP POLICY IF EXISTS "Користувачі можуть створювати сві" ON profiles;
CREATE POLICY "Користувачі можуть створювати сві"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

-- ORDERS TABLE POLICIES
DROP POLICY IF EXISTS "Замовники можуть створювати замов" ON orders;
CREATE POLICY "Замовники можуть створювати замов"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = (select auth.uid()));

DROP POLICY IF EXISTS "Замовники можуть оновлювати свої " ON orders;
CREATE POLICY "Замовники можуть оновлювати свої "
  ON orders
  FOR UPDATE
  TO authenticated
  USING (customer_id = (select auth.uid()))
  WITH CHECK (customer_id = (select auth.uid()));

DROP POLICY IF EXISTS "Замовники можуть видаляти свої за" ON orders;
CREATE POLICY "Замовники можуть видаляти свої за"
  ON orders
  FOR DELETE
  TO authenticated
  USING (customer_id = (select auth.uid()));

-- PROPOSALS TABLE POLICIES
DROP POLICY IF EXISTS "Виконавці та замовники можуть чит" ON proposals;
CREATE POLICY "Виконавці та замовники можуть чит"
  ON proposals
  FOR SELECT
  TO authenticated
  USING (
    executor_id = (select auth.uid()) OR 
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = proposals.order_id 
      AND orders.customer_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Виконавці можуть створювати пропо" ON proposals;
CREATE POLICY "Виконавці можуть створювати пропо"
  ON proposals
  FOR INSERT
  TO authenticated
  WITH CHECK (executor_id = (select auth.uid()));

DROP POLICY IF EXISTS "Виконавці можуть оновлювати свої " ON proposals;
CREATE POLICY "Виконавці можуть оновлювати свої "
  ON proposals
  FOR UPDATE
  TO authenticated
  USING (executor_id = (select auth.uid()))
  WITH CHECK (executor_id = (select auth.uid()));

DROP POLICY IF EXISTS "Виконавці можуть видаляти свої пр" ON proposals;
CREATE POLICY "Виконавці можуть видаляти свої пр"
  ON proposals
  FOR DELETE
  TO authenticated
  USING (executor_id = (select auth.uid()));

-- REVIEWS TABLE POLICIES
DROP POLICY IF EXISTS "Замовники можуть створювати відгу" ON reviews;
CREATE POLICY "Замовники можуть створювати відгу"
  ON reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = (select auth.uid()));

-- Fix function search paths for security
ALTER FUNCTION update_updated_at_column() SET search_path = pg_catalog, public;
ALTER FUNCTION update_executor_rating() SET search_path = pg_catalog, public;
ALTER FUNCTION calculate_executor_level(integer, numeric) SET search_path = pg_catalog, public;
ALTER FUNCTION update_executor_level() SET search_path = pg_catalog, public;

-- Drop unused index if it exists and is truly unused
-- Note: idx_proposals_order_id might be used by foreign key constraint, so we keep it
-- Indexes on foreign keys are important for join performance