-- Fix handle_new_user function to match actual profiles schema
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Insert into profiles with optional data from metadata
  INSERT INTO public.profiles (id, full_name, tahun_masuk, tahun_keluar)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    CASE 
      WHEN NEW.raw_user_meta_data->>'tahun_masuk' IS NOT NULL 
      THEN (NEW.raw_user_meta_data->>'tahun_masuk')::INTEGER
      ELSE NULL
    END,
    CASE 
      WHEN NEW.raw_user_meta_data->>'tahun_keluar' IS NOT NULL 
      THEN (NEW.raw_user_meta_data->>'tahun_keluar')::INTEGER
      ELSE NULL
    END
  );
  
  -- Assign default 'alumni' role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'alumni');
  
  RETURN NEW;
END;
$function$;