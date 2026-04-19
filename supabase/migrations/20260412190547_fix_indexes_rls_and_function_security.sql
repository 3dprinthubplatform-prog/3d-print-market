/*
  # Fix Security and Performance Issues

  ## Changes

  1. Add missing indexes for unindexed foreign keys
     - orders.selected_executor_id
     - reviews.customer_id

  2. Drop unused indexes
     - idx_conversations_last_message
     - idx_news_category

  3. Fix RLS policies on conversations, messages, news tables
     - Replace auth.uid() with (select auth.uid()) for better performance
     - Merge duplicate SELECT policies on news table into one

  4. Fix set_default_active_role function search_path mutable issue
     - Add SET search_path = '' to the function
*/

-- 1. Add missing FK indexes
CREATE INDEX IF NOT EXISTS idx_orders_selected_executor_id ON public.orders(selected_executor_id);
CREATE INDEX IF NOT EXISTS idx_reviews_customer_id ON public.reviews(customer_id);

-- 2. Drop unused indexes
DROP INDEX IF EXISTS public.idx_conversations_last_message;
DROP INDEX IF EXISTS public.idx_news_category;

-- 3. Fix conversations RLS policies
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Participants can update their conversations" ON public.conversations;
DROP POLICY IF EXISTS "Participants can view their conversations" ON public.conversations;

CREATE POLICY "Participants can view their conversations"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = participant_1_id
    OR (select auth.uid()) = participant_2_id
  );

CREATE POLICY "Authenticated users can create conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = participant_1_id
    OR (select auth.uid()) = participant_2_id
  );

CREATE POLICY "Participants can update their conversations"
  ON public.conversations FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = participant_1_id
    OR (select auth.uid()) = participant_2_id
  )
  WITH CHECK (
    (select auth.uid()) = participant_1_id
    OR (select auth.uid()) = participant_2_id
  );

-- 4. Fix messages RLS policies
DROP POLICY IF EXISTS "Participants can view messages in their conversations" ON public.messages;
DROP POLICY IF EXISTS "Authenticated users can send messages" ON public.messages;
DROP POLICY IF EXISTS "Recipients can mark messages as read" ON public.messages;

CREATE POLICY "Participants can view messages in their conversations"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    (
      conversation_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM conversations
        WHERE conversations.id = messages.conversation_id
          AND (conversations.participant_1_id = (select auth.uid()) OR conversations.participant_2_id = (select auth.uid()))
      )
    )
    OR (
      order_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM orders
        WHERE orders.id = messages.order_id
          AND (
            orders.customer_id = (select auth.uid())
            OR orders.selected_executor_id = (select auth.uid())
            OR EXISTS (
              SELECT 1 FROM proposals
              WHERE proposals.order_id = messages.order_id
                AND proposals.executor_id = (select auth.uid())
            )
          )
      )
    )
  );

CREATE POLICY "Authenticated users can send messages"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = sender_id
    AND (
      (
        conversation_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM conversations
          WHERE conversations.id = messages.conversation_id
            AND (conversations.participant_1_id = (select auth.uid()) OR conversations.participant_2_id = (select auth.uid()))
        )
      )
      OR (
        order_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM orders
          WHERE orders.id = messages.order_id
            AND (
              orders.customer_id = (select auth.uid())
              OR orders.selected_executor_id = (select auth.uid())
              OR EXISTS (
                SELECT 1 FROM proposals
                WHERE proposals.order_id = messages.order_id
                  AND proposals.executor_id = (select auth.uid())
              )
            )
        )
      )
    )
  );

CREATE POLICY "Recipients can mark messages as read"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (
    conversation_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
        AND (conversations.participant_1_id = (select auth.uid()) OR conversations.participant_2_id = (select auth.uid()))
    )
  )
  WITH CHECK (
    conversation_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
        AND (conversations.participant_1_id = (select auth.uid()) OR conversations.participant_2_id = (select auth.uid()))
    )
  );

-- 5. Fix news RLS policies - merge duplicate SELECT policies and fix auth.uid()
DROP POLICY IF EXISTS "Admins can read all news" ON public.news;
DROP POLICY IF EXISTS "Anyone can read published news" ON public.news;
DROP POLICY IF EXISTS "Admins can insert news" ON public.news;
DROP POLICY IF EXISTS "Admins can update news" ON public.news;
DROP POLICY IF EXISTS "Admins can delete news" ON public.news;

CREATE POLICY "Anyone can read published news or admins read all"
  ON public.news FOR SELECT
  USING (
    status = 'published'
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid()) AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can insert news"
  ON public.news FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid()) AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can update news"
  ON public.news FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid()) AND profiles.user_type = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid()) AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can delete news"
  ON public.news FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid()) AND profiles.user_type = 'admin'
    )
  );

-- 6. Fix set_default_active_role function search_path
CREATE OR REPLACE FUNCTION public.set_default_active_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
IF NEW.active_role IS NULL OR NEW.active_role = 'customer' THEN
IF NEW.user_type = 'executor' THEN
NEW.active_role := 'executor';
ELSE
NEW.active_role := 'customer';
END IF;
END IF;
RETURN NEW;
END;
$$;
