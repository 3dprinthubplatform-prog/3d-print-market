/*
  # Add complete_order function

  ## Summary
  Adds a database function that allows executors to mark orders as completed.

  ## New Functions
  - `complete_order(p_order_id uuid)` — Sets order status to 'completed', callable only by the assigned executor

  ## Notes
  - Only the selected_executor_id of an order can call this function
  - Order must be in 'in_progress' status to be completed
  - Completed orders are preserved in the database for history
*/

CREATE OR REPLACE FUNCTION complete_order(p_order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order orders%ROWTYPE;
BEGIN
  SELECT * INTO v_order FROM orders WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Замовлення не знайдено';
  END IF;

  IF v_order.selected_executor_id != auth.uid() THEN
    RAISE EXCEPTION 'Тільки виконавець цього замовлення може позначити його як виконане';
  END IF;

  IF v_order.status != 'in_progress' THEN
    RAISE EXCEPTION 'Замовлення повинно бути в статусі "в роботі"';
  END IF;

  UPDATE orders
  SET status = 'completed', updated_at = now()
  WHERE id = p_order_id;

  UPDATE profiles
  SET completed_orders_count = completed_orders_count + 1
  WHERE id = auth.uid();
END;
$$;
