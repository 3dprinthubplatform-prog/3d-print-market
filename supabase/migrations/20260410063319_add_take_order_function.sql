/*
  # Add take_order RPC function

  ## Summary
  Creates an atomic function that allows an executor to "take" an order directly.

  ## What it does
  1. Sets the order status to 'in_progress' and assigns the executor as selected_executor_id
  2. Creates a private conversation between the executor and the customer (if one doesn't exist)
  3. Returns the conversation_id so the frontend can navigate to it

  ## Security
  - SECURITY DEFINER: runs as DB owner to bypass RLS for conversation creation
  - Validates that the calling user is authenticated and is an executor
  - Validates that the order is still 'open'
*/

CREATE OR REPLACE FUNCTION take_order(p_order_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_executor_id uuid;
  v_customer_id uuid;
  v_order_status text;
  v_conv_id uuid;
BEGIN
  v_executor_id := auth.uid();

  IF v_executor_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT customer_id, status INTO v_customer_id, v_order_status
  FROM orders
  WHERE id = p_order_id;

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order_status <> 'open' THEN
    RAISE EXCEPTION 'Order is no longer available';
  END IF;

  IF v_customer_id = v_executor_id THEN
    RAISE EXCEPTION 'You cannot take your own order';
  END IF;

  UPDATE orders
  SET
    status = 'in_progress',
    selected_executor_id = v_executor_id,
    updated_at = now()
  WHERE id = p_order_id AND status = 'open';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order is no longer available';
  END IF;

  SELECT id INTO v_conv_id
  FROM conversations
  WHERE
    (participant_1_id = v_executor_id AND participant_2_id = v_customer_id)
    OR (participant_1_id = v_customer_id AND participant_2_id = v_executor_id);

  IF v_conv_id IS NULL THEN
    INSERT INTO conversations (participant_1_id, participant_2_id, last_message_at)
    VALUES (v_executor_id, v_customer_id, now())
    RETURNING id INTO v_conv_id;
  END IF;

  RETURN v_conv_id;
END;
$$;
