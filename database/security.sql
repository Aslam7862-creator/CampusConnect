ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users
    ADD COLUMN IF NOT EXISTS auth_user_id UUID UNIQUE
    REFERENCES auth.users(id) ON DELETE CASCADE;

UPDATE public.users AS profile
SET auth_user_id = auth_user.id
FROM auth.users AS auth_user
WHERE lower(profile.email) = lower(auth_user.email)
  AND profile.auth_user_id IS NULL;

INSERT INTO public.users (id, auth_user_id, email, role)
SELECT auth_user.id, auth_user.id, auth_user.email, 'student'
FROM auth.users AS auth_user
WHERE auth_user.email IS NOT NULL
  AND NOT EXISTS (
      SELECT 1
      FROM public.users AS profile
      WHERE profile.auth_user_id = auth_user.id
  );

DROP POLICY IF EXISTS "users_read_own_profile" ON public.users;
CREATE POLICY "users_read_own_profile"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (auth_user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "events_read_open_or_owned" ON public.events;
CREATE POLICY "events_read_open_or_owned"
    ON public.events
    FOR SELECT
    TO anon, authenticated
    USING (
        status = 'open'
        OR EXISTS (
            SELECT 1
            FROM public.users AS profile
            WHERE profile.id = events.organizer_id
              AND profile.auth_user_id = (SELECT auth.uid())
        )
    );

DROP POLICY IF EXISTS "registrations_read_own" ON public.registrations;
CREATE POLICY "registrations_read_own"
    ON public.registrations
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.users AS profile
            WHERE profile.id = registrations.user_id
              AND profile.auth_user_id = (SELECT auth.uid())
        )
    );

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.email IS NOT NULL THEN
        UPDATE public.users
        SET email = NEW.email
        WHERE auth_user_id = NEW.id;

        IF NOT FOUND THEN
            UPDATE public.users
            SET auth_user_id = NEW.id
            WHERE lower(email) = lower(NEW.email)
              AND auth_user_id IS NULL;

            IF NOT FOUND THEN
                INSERT INTO public.users (id, auth_user_id, email, role)
                VALUES (NEW.id, NEW.id, NEW.email, 'student');
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_auth_user();

CREATE OR REPLACE FUNCTION public.register_for_event(
    p_event_id uuid,
    p_user_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    selected_event public.events%ROWTYPE;
    booked_count integer;
    new_registration public.registrations%ROWTYPE;
BEGIN
    SELECT *
    INTO selected_event
    FROM public.events
    WHERE id = p_event_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('status', 'NOT_FOUND');
    END IF;

    IF selected_event.status <> 'open' THEN
        RETURN jsonb_build_object('status', 'EVENT_CLOSED');
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.registrations
        WHERE user_id = p_user_id
          AND event_id = p_event_id
    ) THEN
        RETURN jsonb_build_object('status', 'DUPLICATE');
    END IF;

    SELECT count(*)
    INTO booked_count
    FROM public.registrations
    WHERE event_id = p_event_id;

    IF booked_count >= selected_event.capacity THEN
        RETURN jsonb_build_object('status', 'EVENT_FULL');
    END IF;

    INSERT INTO public.registrations (user_id, event_id)
    VALUES (p_user_id, p_event_id)
    RETURNING * INTO new_registration;

    RETURN jsonb_build_object(
        'status', 'REGISTERED',
        'registration_id', new_registration.id
    );
END;
$$;

REVOKE ALL ON FUNCTION public.register_for_event(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_for_event(uuid, uuid) TO service_role;
