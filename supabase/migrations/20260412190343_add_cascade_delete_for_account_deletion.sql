/*
  # Add CASCADE DELETE for account deletion

  ## Summary
  Adds ON DELETE CASCADE to all foreign key constraints that reference profiles.id
  so that when a user's auth account is deleted, all related data is automatically removed.

  ## Changes
  1. messages.sender_id -> profiles.id: SET NULL (messages stay, sender anonymous)
  2. conversations.participant_1_id -> profiles.id: CASCADE
  3. conversations.participant_2_id -> profiles.id: CASCADE  
  4. proposals.executor_id -> profiles.id: CASCADE
  5. orders.customer_id -> profiles.id: CASCADE
  6. orders.selected_executor_id -> profiles.id: SET NULL
  7. reviews.executor_id -> profiles.id: CASCADE
  8. reviews.customer_id -> profiles.id: CASCADE
  9. profiles.id -> auth.users.id: CASCADE (profile auto-deleted when auth user deleted)

  ## Notes
  - Deleting a profile cascades to orders, proposals, conversations, reviews
  - Messages from deleted users get sender_id set to NULL
*/

ALTER TABLE messages DROP CONSTRAINT IF EXISTS messages_sender_id_fkey;
ALTER TABLE messages ADD CONSTRAINT messages_sender_id_fkey
  FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_participant_1_id_fkey;
ALTER TABLE conversations ADD CONSTRAINT conversations_participant_1_id_fkey
  FOREIGN KEY (participant_1_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_participant_2_id_fkey;
ALTER TABLE conversations ADD CONSTRAINT conversations_participant_2_id_fkey
  FOREIGN KEY (participant_2_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE proposals DROP CONSTRAINT IF EXISTS proposals_executor_id_fkey;
ALTER TABLE proposals ADD CONSTRAINT proposals_executor_id_fkey
  FOREIGN KEY (executor_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_customer_id_fkey;
ALTER TABLE orders ADD CONSTRAINT orders_customer_id_fkey
  FOREIGN KEY (customer_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_selected_executor_id_fkey;
ALTER TABLE orders ADD CONSTRAINT orders_selected_executor_id_fkey
  FOREIGN KEY (selected_executor_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_executor_id_fkey;
ALTER TABLE reviews ADD CONSTRAINT reviews_executor_id_fkey
  FOREIGN KEY (executor_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_customer_id_fkey;
ALTER TABLE reviews ADD CONSTRAINT reviews_customer_id_fkey
  FOREIGN KEY (customer_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE profiles ADD CONSTRAINT profiles_id_fkey
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
