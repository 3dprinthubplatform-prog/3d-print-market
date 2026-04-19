/*
  # Rollback to state after add_price_per_gram_to_profiles

  ## Summary
  Reverts all database changes made after migration 20260412165519_add_price_per_gram_to_profiles.sql.
  This includes reverting:
  1. CASCADE DELETE foreign key constraints (back to original behavior)
  2. Reverting indexes added/dropped in fix_indexes_rls_and_function_security
  3. Reverting RLS policy changes for conversations, messages, news
  4. Removing email_verified column if it somehow exists
  5. Reverting profiles INSERT policy back to authenticated-only

  ## Changes
  - Profiles INSERT policy: remove anon access, restore authenticated-only
  - Drop email_verified column if exists
  - Revert conversations/messages/news RLS policies
  - Revert CASCADE foreign keys back to original constraints
  - Restore original set_default_active_role without SET search_path
*/

-- 1. Revert profiles INSERT policy (remove anon access)
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Користувачі можуть створювати сві" ON public.profiles;

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- 2. Remove email_verified column if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email_verified'
  ) THEN
    ALTER TABLE profiles DROP COLUMN email_verified;
  END IF;
END $$;

-- 3. Revert conversations RLS policies
DROP POLICY IF EXISTS "Participants can view their conversations" ON public.conversations;
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Participants can update their conversations" ON public.conversations;

CREATE POLICY "Participants can view their conversations"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    auth.uid() = participant_1_id
    OR auth.uid() = participant_2_id
  );

CREATE POLICY "Authenticated users can create conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = participant_1_id
    OR auth.uid() = participant_2_id
  );

CREATE POLICY "Participants can update their conversations"
  ON public.conversations FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = participant_1_id
    OR auth.uid() = participant_2_id
  )
  WITH CHECK (
    auth.uid() = participant_1_id
    OR auth.uid() = participant_2_id
  );

-- 4. Revert messages RLS policies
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
          AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
      )
    )
    OR (
      order_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM orders
        WHERE orders.id = messages.order_id
          AND (
            orders.customer_id = auth.uid()
            OR orders.selected_executor_id = auth.uid()
            OR EXISTS (
              SELECT 1 FROM proposals
              WHERE proposals.order_id = messages.order_id
                AND proposals.executor_id = auth.uid()
            )
          )
      )
    )
  );

CREATE POLICY "Authenticated users can send messages"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND (
      (
        conversation_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM conversations
          WHERE conversations.id = messages.conversation_id
            AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
        )
      )
      OR (
        order_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM orders
          WHERE orders.id = messages.order_id
            AND (
              orders.customer_id = auth.uid()
              OR orders.selected_executor_id = auth.uid()
              OR EXISTS (
                SELECT 1 FROM proposals
                WHERE proposals.order_id = messages.order_id
                  AND proposals.executor_id = auth.uid()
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
        AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
    )
  )
  WITH CHECK (
    conversation_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
        AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
    )
  );

-- 5. Revert news RLS policies
DROP POLICY IF EXISTS "Anyone can read published news or admins read all" ON public.news;
DROP POLICY IF EXISTS "Admins can insert news" ON public.news;
DROP POLICY IF EXISTS "Admins can update news" ON public.news;
DROP POLICY IF EXISTS "Admins can delete news" ON public.news;

CREATE POLICY "Admins can read all news"
  ON public.news FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Anyone can read published news"
  ON public.news FOR SELECT
  USING (status = 'published');

CREATE POLICY "Admins can insert news"
  ON public.news FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can update news"
  ON public.news FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.user_type = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Admins can delete news"
  ON public.news FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.user_type = 'admin'
    )
  );

-- 6. Revert CASCADE foreign keys back to original (RESTRICT/NO ACTION)
ALTER TABLE messages DROP CONSTRAINT IF EXISTS messages_sender_id_fkey;
ALTER TABLE messages ADD CONSTRAINT messages_sender_id_fkey
  FOREIGN KEY (sender_id) REFERENCES profiles(id);

ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_participant_1_id_fkey;
ALTER TABLE conversations ADD CONSTRAINT conversations_participant_1_id_fkey
  FOREIGN KEY (participant_1_id) REFERENCES profiles(id);

ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_participant_2_id_fkey;
ALTER TABLE conversations ADD CONSTRAINT conversations_participant_2_id_fkey
  FOREIGN KEY (participant_2_id) REFERENCES profiles(id);

ALTER TABLE proposals DROP CONSTRAINT IF EXISTS proposals_executor_id_fkey;
ALTER TABLE proposals ADD CONSTRAINT proposals_executor_id_fkey
  FOREIGN KEY (executor_id) REFERENCES profiles(id);

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_customer_id_fkey;
ALTER TABLE orders ADD CONSTRAINT orders_customer_id_fkey
  FOREIGN KEY (customer_id) REFERENCES profiles(id);

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_selected_executor_id_fkey;
ALTER TABLE orders ADD CONSTRAINT orders_selected_executor_id_fkey
  FOREIGN KEY (selected_executor_id) REFERENCES profiles(id);

ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_executor_id_fkey;
ALTER TABLE reviews ADD CONSTRAINT reviews_executor_id_fkey
  FOREIGN KEY (executor_id) REFERENCES profiles(id);

ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_customer_id_fkey;
ALTER TABLE reviews ADD CONSTRAINT reviews_customer_id_fkey
  FOREIGN KEY (customer_id) REFERENCES profiles(id);

-- 7. Drop indexes added in fix_indexes_rls_and_function_security
DROP INDEX IF EXISTS public.idx_orders_selected_executor_id;
DROP INDEX IF EXISTS public.idx_reviews_customer_id;

-- 8. Restore original set_default_active_role without SET search_path
CREATE OR REPLACE FUNCTION public.set_default_active_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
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
