/*
  # Fix Security Issues

  1. Drop Unused Indexes
    - `idx_orders_selected_executor_id` on `public.orders`
    - `idx_reviews_customer_id` on `public.reviews`
    - `idx_blog_articles_slug` on `public.blog_articles`
    - `idx_blog_articles_published_created` on `public.blog_articles`
    - `idx_blog_articles_category` on `public.blog_articles`

  2. Fix Multiple Permissive Policies on `public.blog_articles`
    - Drop conflicting SELECT policies for `authenticated` role
    - Replace with a single consolidated policy: authenticated users see all articles,
      anonymous users see only published ones

  3. Fix Mutable Search Path on `public.assign_early_access`
    - Recreate the function with `SET search_path = public` to prevent search path injection
*/

-- Drop unused indexes
DROP INDEX IF EXISTS public.idx_orders_selected_executor_id;
DROP INDEX IF EXISTS public.idx_reviews_customer_id;
DROP INDEX IF EXISTS public.idx_blog_articles_slug;
DROP INDEX IF EXISTS public.idx_blog_articles_published_created;
DROP INDEX IF EXISTS public.idx_blog_articles_category;

-- Fix multiple permissive SELECT policies on blog_articles
DROP POLICY IF EXISTS "Anyone can view published articles" ON public.blog_articles;
DROP POLICY IF EXISTS "Authenticated users can view all articles" ON public.blog_articles;

CREATE POLICY "Authenticated users can view all articles"
  ON public.blog_articles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anon users can view published articles"
  ON public.blog_articles
  FOR SELECT
  TO anon
  USING (published = true);

-- Fix mutable search_path on assign_early_access function
CREATE OR REPLACE FUNCTION public.assign_early_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_count integer;
BEGIN
  IF NEW.user_type = 'executor' THEN
    SELECT COUNT(*) INTO current_count
    FROM profiles
    WHERE user_type = 'executor' AND early_access = true;

    IF current_count < 10 THEN
      UPDATE profiles SET early_access = true WHERE id = NEW.id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
