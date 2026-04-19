/*
  # Update Welcome Message Trigger by User Type

  ## Summary
  Updates the welcome message trigger to send different messages depending on
  whether the new user registered as a customer (замовник) or executor (виконавець).

  ## Changes
  - Modified `send_welcome_message` function to check `NEW.user_type`
  - Customers receive a message about finding executors and creating orders
  - Executors receive a message about taking orders and filling their profile
  - Admin users are skipped as before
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
  v_welcome_text text;
BEGIN
  IF NEW.user_type = 'customer' THEN
    v_welcome_text := 'Вітаємо на нашій платформі! Ми раді бачити вас серед наших користувачів. Тут ви можете знаходити виконавців, створювати замовлення та легко спілкуватися для досягнення найкращого результату. Бажаємо вам приємного користування та успішних проєктів!';
  ELSIF NEW.user_type = 'executor' THEN
    v_welcome_text := 'Вітаємо на нашій платформі! Ми раді бачити вас серед наших користувачів. Тут ви можете брати в роботу розміщені замовлення. Просимо максимально детально заповнювати свій профіль виконавця, щоб замовник міг вас легко знайти. Бажаємо вам приємного користування та успішних проєктів!!';
  ELSE
    RETURN NEW;
  END IF;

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
