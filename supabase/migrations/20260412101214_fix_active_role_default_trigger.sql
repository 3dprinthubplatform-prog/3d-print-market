/*
  # Fix active_role default for new users

  Sets active_role automatically based on user_type when a new profile is inserted
  and active_role is not explicitly provided. This ensures executors start with
  active_role = 'executor' instead of the column default 'customer'.
*/

CREATE OR REPLACE FUNCTION set_default_active_role()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_default_active_role ON profiles;

CREATE TRIGGER trg_set_default_active_role
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_default_active_role();
