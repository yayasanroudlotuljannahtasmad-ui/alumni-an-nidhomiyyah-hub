-- Fix audit logging trigger function so it works across heterogeneous tables
CREATE OR REPLACE FUNCTION public.log_admin_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID;
  v_action_type audit_action_type;
  v_details TEXT;
  v_record RECORD;
  v_identifier TEXT;
  v_json JSONB;
  v_table TEXT;
BEGIN
  v_user_id := auth.uid();

  -- Skip if no user (system operations)
  IF v_user_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  -- Only log admin activity
  IF NOT has_role(v_user_id, 'admin') THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  v_table := TG_TABLE_NAME;

  -- Determine action type and record
  IF TG_OP = 'INSERT' THEN
    v_action_type := 'CREATE';
    v_record := NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    v_action_type := 'UPDATE';
    v_record := NEW;
  ELSIF TG_OP = 'DELETE' THEN
    v_action_type := 'DELETE';
    v_record := OLD;
  END IF;

  -- Safely read potential identifier fields (avoid "record has no field" runtime errors)
  v_json := to_jsonb(v_record);
  v_identifier := COALESCE(
    NULLIF(v_json->>'title', ''),
    NULLIF(v_json->>'name', ''),
    NULLIF(v_json->>'first_name', ''),
    NULLIF(v_json->>'description', ''),
    NULLIF(v_json->>'full_name', ''),
    NULLIF(v_json->>'caption', ''),
    NULLIF(v_json->>'keterangan', ''),
    NULLIF(v_json->>'id', '')
  );

  IF v_identifier IS NULL THEN
    v_identifier := 'unknown';
  END IF;

  v_details := CASE TG_OP
    WHEN 'INSERT' THEN 'Menambahkan ' || v_table || ': ' || v_identifier
    WHEN 'UPDATE' THEN 'Mengubah ' || v_table || ': ' || v_identifier
    WHEN 'DELETE' THEN 'Menghapus ' || v_table || ': ' || v_identifier
  END;

  INSERT INTO public.audit_logs (admin_id, action_type, target_module, details)
  VALUES (v_user_id, v_action_type, v_table, v_details);

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Ensure article categories match the admin UI options (prevents 400 on insert/update)
ALTER TABLE public.articles
  DROP CONSTRAINT IF EXISTS articles_category_check;

ALTER TABLE public.articles
  ADD CONSTRAINT articles_category_check
  CHECK (
    category = ANY (
      ARRAY[
        'berita'::text,
        'opini'::text,
        'kajian'::text,
        'fiqh'::text,
        'tafsir'::text,
        'hadits'::text,
        'akhlak'::text,
        'kabar-alumni'::text
      ]
    )
  );

-- Re-attach audit triggers consistently across admin-managed tables (excluding audit_logs)
DO $$
DECLARE
  r RECORD;
  v_tbl TEXT;
  v_trigger_name TEXT;
  v_tables TEXT[] := ARRAY[
    'profiles',
    'articles',
    'videos',
    'gallery',
    'pages',
    'transactions',
    'announcements',
    'hero_settings',
    'user_roles',
    'financial_records'
  ];
BEGIN
  -- Drop any existing triggers that call log_admin_activity on these tables (avoid duplicates)
  FOR r IN
    SELECT t.tgname, t.tgrelid::regclass AS tbl
    FROM pg_trigger t
    JOIN pg_proc p ON p.oid = t.tgfoid
    WHERE NOT t.tgisinternal
      AND p.proname = 'log_admin_activity'
      AND t.tgrelid::regclass::text = ANY(
        ARRAY[
          'public.profiles',
          'public.articles',
          'public.videos',
          'public.gallery',
          'public.pages',
          'public.transactions',
          'public.announcements',
          'public.hero_settings',
          'public.user_roles',
          'public.financial_records'
        ]
      )
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %s', r.tgname, r.tbl);
  END LOOP;

  -- Create one trigger per table with a deterministic name
  FOREACH v_tbl IN ARRAY v_tables
  LOOP
    v_trigger_name := 'trg_log_admin_activity_' || v_tbl;

    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I', v_trigger_name, v_tbl);
    EXECUTE format(
      'CREATE TRIGGER %I AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity()',
      v_trigger_name,
      v_tbl
    );
  END LOOP;
END;
$$;