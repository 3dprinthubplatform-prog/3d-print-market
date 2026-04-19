/*
  # Add release_order function

  Allows an executor to release (give up) an order they have taken.
  After releasing, the order status returns to 'open' and becomes
  available for other executors again.

  1. New Function
    - `release_order(p_order_id uuid)` - SECURITY DEFINER function
      - Validates the caller is the currently selected executor
      - Resets order status to 'open'
      - Clears selected_executor_id
      - Returns void
*/

CREATE OR REPLACE FUNCTION public.release_order(p_order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_executor_id uuid;
  v_selected_executor_id uuid;
  v_order_status text;
BEGIN
  v_executor_id := auth.uid();

  IF v_executor_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT selected_executor_id, status
  INTO v_selected_executor_id, v_order_status
  FROM orders
  WHERE id = p_order_id;

  IF v_selected_executor_id IS NULL THEN
    RAISE EXCEPTION 'Order not found or not taken';
  END IF;

  IF v_selected_executor_id <> v_executor_id THEN
    RAISE EXCEPTION 'You are not the executor of this order';
  END IF;

  IF v_order_status <> 'in_progress' THEN
    RAISE EXCEPTION 'Order is not in progress';
  END IF;

  UPDATE orders
  SET
    status = 'open',
    selected_executor_id = NULL,
    updated_at = now()
  WHERE id = p_order_id
    AND selected_executor_id = v_executor_id
    AND status = 'in_progress';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Could not release the order';
  END IF;
END;
$$;
