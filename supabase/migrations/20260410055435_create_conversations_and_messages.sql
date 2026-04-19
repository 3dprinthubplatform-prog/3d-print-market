/*
  # Create Conversations and Messages System

  ## Summary
  Adds a full private messaging system with order-based chat support.

  ## New Tables

  ### conversations
  - Stores private 1-on-1 conversations between two users
  - `id` - UUID primary key
  - `participant_1_id` - First participant (FK to profiles)
  - `participant_2_id` - Second participant (FK to profiles)
  - `last_message_at` - Timestamp of the latest message (for sorting inbox)
  - `created_at` - When conversation was created

  ### messages
  - Stores all messages for both private conversations and order-specific chats
  - `id` - UUID primary key
  - `conversation_id` - Optional FK to conversations (for private chats)
  - `order_id` - Optional FK to orders (for order-based chat)
  - `sender_id` - FK to profiles (who sent the message)
  - `text` - Message content
  - `is_read` - Whether the recipient has read the message
  - `created_at` - When message was sent

  ## Security
  - RLS enabled on both tables
  - Only participants can read/write their own conversations
  - Only authenticated users can send messages
*/

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_1_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  participant_2_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_message_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  CONSTRAINT unique_conversation UNIQUE (participant_1_id, participant_2_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  text text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT check_message_context CHECK (
    (conversation_id IS NOT NULL AND order_id IS NULL) OR
    (conversation_id IS NULL AND order_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_conversations_participant_1 ON conversations(participant_1_id);
CREATE INDEX IF NOT EXISTS idx_conversations_participant_2 ON conversations(participant_2_id);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message ON conversations(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_order ON messages(order_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages(is_read) WHERE is_read = false;

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their conversations"
  ON conversations FOR SELECT
  TO authenticated
  USING (
    auth.uid() = participant_1_id OR auth.uid() = participant_2_id
  );

CREATE POLICY "Authenticated users can create conversations"
  ON conversations FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = participant_1_id OR auth.uid() = participant_2_id
  );

CREATE POLICY "Participants can update their conversations"
  ON conversations FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = participant_1_id OR auth.uid() = participant_2_id
  )
  WITH CHECK (
    auth.uid() = participant_1_id OR auth.uid() = participant_2_id
  );

CREATE POLICY "Participants can view messages in their conversations"
  ON messages FOR SELECT
  TO authenticated
  USING (
    (conversation_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
    ))
    OR
    (order_id IS NOT NULL AND EXISTS (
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
    ))
  );

CREATE POLICY "Authenticated users can send messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND (
      (conversation_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM conversations
        WHERE conversations.id = messages.conversation_id
        AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
      ))
      OR
      (order_id IS NOT NULL AND EXISTS (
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
      ))
    )
  );

CREATE POLICY "Recipients can mark messages as read"
  ON messages FOR UPDATE
  TO authenticated
  USING (
    (conversation_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
    ))
  )
  WITH CHECK (
    (conversation_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
    ))
  );
