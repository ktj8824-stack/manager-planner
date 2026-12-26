-- 2026-12-25 대표 결정: 매니저가 '본인이 등록한 일정'은 앱에서 직접 고칠 수 있게 (수정하면 본사에 알림)
--  · 바꾸는 것: 일정 보호 규칙(security_guard_schedule) 하나. 자료는 건드리지 않아요. 두 번 실행해도 괜찮아요.
--  · 고칠 수 있는 일정: 본인이 등록했고(created_by) 지금도 본인 담당(manager_id)인 것만
--  · 여전히 안 되는 것: 담당 바꾸기, 비공개 바꾸기, 삭제, 본사나 다른 매니저가 등록한 일정의 내용 바꾸기
--  · 실행하는 곳: Supabase → SQL Editor (ktj8824-stack's Project). 앱을 합치기 '전에' 먼저 실행해 주세요.
BEGIN;

-- 서버에 있는 규칙이 우리가 아는 것과 다르면 덮어쓰지 않고 멈춤
DO $check$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'security_guard_schedule'
        AND p.prosrc LIKE '%Only status, timeline_items and status_logs may be changed%'
        AND p.prosrc LIKE '%Schedule identity and creator are immutable%'
        AND p.prosrc LIKE '%Cross-tenant schedule assignment denied%') THEN
    RAISE EXCEPTION '서버의 일정 보호 규칙이 예상과 달라요. 실행을 멈췄어요. Claude 에게 알려 주세요.';
  END IF;
END $check$;

CREATE OR REPLACE FUNCTION public.security_guard_schedule()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  IF TG_OP = 'INSERT' THEN
    -- Current client omits created_by. Attribute new rows without trusting payload.
    IF NEW.created_by IS NULL THEN NEW.created_by := auth.uid(); END IF;
    IF NEW.created_by IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'Cannot impersonate a schedule creator' USING ERRCODE = '42501';
    END IF;
    IF public.get_current_user_role() NOT IN ('ceo', 'hq_admin', 'manager', 'indie_manager')
       OR public.get_current_user_role() IS NULL THEN
      RAISE EXCEPTION 'Schedule creation is not permitted' USING ERRCODE = '42501';
    END IF;
    IF NOT public.is_ceo_or_hq_admin() AND NEW.manager_id IS DISTINCT FROM auth.uid() THEN
      -- Personal/ordinary managers may create only self-assigned schedules.
      IF NEW.manager_id IS NULL THEN NEW.manager_id := auth.uid();
      ELSE RAISE EXCEPTION 'Cannot assign another manager' USING ERRCODE = '42501'; END IF;
    END IF;
    NEW.created_at := statement_timestamp();
  ELSE
    -- Even HQ cannot move a row to another tenant or rewrite its identity/audit origin.
    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_by IS DISTINCT FROM OLD.created_by
       OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'Schedule identity and creator are immutable' USING ERRCODE = '42501';
    END IF;
    IF NOT public.security_schedule_access(OLD.artist_id, OLD.manager_id,
      OLD.created_by, OLD.is_secret, OLD.secret_level) THEN
      RAISE EXCEPTION 'Schedule access denied' USING ERRCODE = '42501';
    END IF;
    IF public.security_personal_schedule(OLD.created_by, OLD.manager_id)
       AND NOT public.security_personal_schedule(NEW.created_by, NEW.manager_id) THEN
      RAISE EXCEPTION 'Personal schedule must remain self-assigned' USING ERRCODE = '42501';
    END IF;
    -- 2026-12-25 대표 결정: 회사 매니저는 '본인이 등록했고 지금도 본인 담당'인 일정의 내용을 고칠 수 있음.
    --  담당·등록자·비공개 여부·반복 묶음은 여전히 못 바꾸고, 삭제도 본사만 (삭제 정책은 그대로)
    IF public.get_current_user_role() = 'manager'
       AND OLD.created_by = auth.uid() AND OLD.manager_id = auth.uid() THEN
      IF (to_jsonb(NEW) - ARRAY['title', 'category', 'artist_id', 'vehicle_id', 'date', 'start_time', 'end_time',
          'location', 'shop_location', 'notes', 'departure_info', 'outfit', 'supplies', 'shop_info', 'contact_info',
          'status', 'timeline_items', 'status_logs', 'updated_at'])
        IS DISTINCT FROM
        (to_jsonb(OLD) - ARRAY['title', 'category', 'artist_id', 'vehicle_id', 'date', 'start_time', 'end_time',
          'location', 'shop_location', 'notes', 'departure_info', 'outfit', 'supplies', 'shop_info', 'contact_info',
          'status', 'timeline_items', 'status_logs', 'updated_at']) THEN
        RAISE EXCEPTION 'Manager, secrecy and series of an own schedule cannot be changed' USING ERRCODE = '42501';
      END IF;
    ELSIF NOT public.is_ceo_or_hq_admin()
       AND NOT public.security_personal_schedule(OLD.created_by, OLD.manager_id) AND
      (to_jsonb(NEW) - ARRAY['status', 'timeline_items', 'status_logs', 'updated_at'])
      IS DISTINCT FROM
      (to_jsonb(OLD) - ARRAY['status', 'timeline_items', 'status_logs', 'updated_at']) THEN
      RAISE EXCEPTION 'Only status, timeline_items and status_logs may be changed' USING ERRCODE = '42501';
    END IF;
  END IF;
  IF NOT public.security_schedule_scope(NEW.created_by, NEW.manager_id)
     OR (NEW.manager_id IS NOT NULL AND NOT public.security_same_tenant(NEW.manager_id)) THEN
    RAISE EXCEPTION 'Cross-tenant schedule assignment denied' USING ERRCODE = '42501';
  END IF;
  NEW.updated_at := statement_timestamp();
  RETURN NEW;
END; $$;

COMMIT;
