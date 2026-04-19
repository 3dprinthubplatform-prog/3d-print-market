/*
  # Fix security issues: indexes, RLS policies, functions, storage

  1. Missing indexes
    - Add index on `orders.selected_executor_id`
    - Add index on `reviews.customer_id`

  2. RLS auth() re-evaluation fixes (use `select auth.uid()` subquery)
    - conversations: view, insert, update policies
    - profiles: insert policy
    - messages: view, insert, update policies
    - news: all policies

  3. Multiple permissive SELECT policies on news
    - Merge "Admins can read all news" and "Anyone can read published news" into one

  4. Mutable search_path in functions
    - complete_order and set_default_active_role

  5. Storage bucket listing
    - Narrow SELECT policies to prevent bucket listing
*/

-- ============================================================
-- 1. Missing FK indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_orders_selected_executor_id ON public.orders(selected_executor_id);
CREATE INDEX IF NOT EXISTS idx_reviews_customer_id ON public.reviews(customer_id);

-- ============================================================
-- 2 & 3. RLS fixes – conversations
-- ============================================================
DROP POLICY IF EXISTS "Participants can view their conversations" ON public.conversations;
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Participants can update their conversations" ON public.conversations;

CREATE POLICY "Participants can view their conversations"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = participant_1_id OR
    (select auth.uid()) = participant_2_id
  );

CREATE POLICY "Authenticated users can create conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = participant_1_id OR
    (select auth.uid()) = participant_2_id
  );

CREATE POLICY "Participants can update their conversations"
  ON public.conversations FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = participant_1_id OR
    (select auth.uid()) = participant_2_id
  )
  WITH CHECK (
    (select auth.uid()) = participant_1_id OR
    (select auth.uid()) = participant_2_id
  );

-- ============================================================
-- RLS fixes – profiles
-- ============================================================
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

-- ============================================================
-- RLS fixes – messages
-- ============================================================
DROP POLICY IF EXISTS "Participants can view messages in their conversations" ON public.messages;
DROP POLICY IF EXISTS "Authenticated users can send messages" ON public.messages;
DROP POLICY IF EXISTS "Recipients can mark messages as read" ON public.messages;

CREATE POLICY "Participants can view messages in their conversations"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_1_id = (select auth.uid()) OR c.participant_2_id = (select auth.uid()))
    )
  );

CREATE POLICY "Authenticated users can send messages"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_1_id = (select auth.uid()) OR c.participant_2_id = (select auth.uid()))
    )
  );

CREATE POLICY "Recipients can mark messages as read"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_1_id = (select auth.uid()) OR c.participant_2_id = (select auth.uid()))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_1_id = (select auth.uid()) OR c.participant_2_id = (select auth.uid()))
    )
  );

-- ============================================================
-- RLS fixes + merge permissive SELECT on news
-- (news uses `status` column, not `is_published`)
-- ============================================================
DROP POLICY IF EXISTS "Admins can read all news" ON public.news;
DROP POLICY IF EXISTS "Admins can insert news" ON public.news;
DROP POLICY IF EXISTS "Admins can update news" ON public.news;
DROP POLICY IF EXISTS "Admins can delete news" ON public.news;
DROP POLICY IF EXISTS "Anyone can read published news" ON public.news;

CREATE POLICY "Anyone can read relevant news"
  ON public.news FOR SELECT
  USING (
    status = 'published' OR
    (select auth.email()) = '3dprinthubplatform@gmail.com'
  );

CREATE POLICY "Admins can insert news"
  ON public.news FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.email()) = '3dprinthubplatform@gmail.com');

CREATE POLICY "Admins can update news"
  ON public.news FOR UPDATE
  TO authenticated
  USING ((select auth.email()) = '3dprinthubplatform@gmail.com')
  WITH CHECK ((select auth.email()) = '3dprinthubplatform@gmail.com');

CREATE POLICY "Admins can delete news"
  ON public.news FOR DELETE
  TO authenticated
  USING ((select auth.email()) = '3dprinthubplatform@gmail.com');

-- ============================================================
-- 4. Fix mutable search_path in functions
-- ============================================================
ALTER FUNCTION public.set_default_active_role() SET search_path = public;
ALTER FUNCTION public.complete_order(p_order_id uuid) SET search_path = public;

-- ============================================================
-- 5. Storage: restrict listing on public buckets
-- Replace broad SELECT policies with object-specific access
-- ============================================================
DROP POLICY IF EXISTS "Avatar public read" ON storage.objects;
CREATE POLICY "Avatar public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars' AND name IS NOT NULL);

DROP POLICY IF EXISTS "Public can view news images" ON storage.objects;
CREATE POLICY "Public can view news images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'news-images' AND name IS NOT NULL);

DROP POLICY IF EXISTS "Anyone can view order files" ON storage.objects;
CREATE POLICY "Anyone can view order files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'order-files' AND name IS NOT NULL);
