/*
  # Welcome Message Trigger

  ## Summary
  Automatically sends a welcome message to every new user upon registration.

  ## How it works
  - A trigger fires after a new row is inserted into the `profiles` table
  - It finds the admin user's ID to use as the sender
  - Creates a conversation between admin and the new user
  - Inserts a welcome message into that conversation

  ## Notes
  - Uses SECURITY DEFINER to bypass RLS (runs as the function owner)
  - If no admin profile exists, the trigger silently skips sending
  - The UNIQUE constraint on conversations prevents duplicates
*/

CREATE OR REPLACE FUNCTION send_welcome_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid;
  v_conv_id uuid;
  v_welcome_text text := 'Вітаємо на нашій платформі! 

Ми раді бачити вас серед наших користувачів. Тут ви можете знаходити виконавців, створювати замовлення та легко спілкуватися для досягнення найкращого результату.

Бажаємо вам приємного користування та успішних проєктів!';
BEGIN
  SELECT id INTO v_admin_id FROM profiles WHERE user_type = 'admin' LIMIT 1;

  IF v_admin_id IS NULL OR v_admin_id = NEW.id THEN
    RETURN NEW;
  END IF;

  INSERT INTO conversations (participant_1_id, participant_2_id, last_message_at)
  VALUES (v_admin_id, NEW.id, now())
  ON CONFLICT (participant_1_id, participant_2_id) DO NOTHING
  RETURNING id INTO v_conv_id;

  IF v_conv_id IS NULL THEN
    SELECT id INTO v_conv_id FROM conversations
    WHERE participant_1_id = v_admin_id AND participant_2_id = NEW.id;
  END IF;

  IF v_conv_id IS NOT NULL THEN
    INSERT INTO messages (conversation_id, sender_id, text, is_read, created_at)
    VALUES (v_conv_id, v_admin_id, v_welcome_text, false, now());
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_new_profile_welcome ON profiles;

CREATE TRIGGER on_new_profile_welcome
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION send_welcome_message();
