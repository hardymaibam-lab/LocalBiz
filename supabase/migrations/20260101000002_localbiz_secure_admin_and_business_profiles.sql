ALTER TABLE public.profiles ADD COLUMN email text NOT NULL DEFAULT '';

CREATE OR REPLACE FUNCTION public.handle_localbiz_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role public.app_role;
  requested_business_name text;
  requested_business_category text;
  requested_business_location text;
  requested_business_description text;
BEGIN
  INSERT INTO public.profiles (id, display_name, email)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'display_name', ''), 'LocalBiz member'),
    COALESCE(NEW.email, '')
  );

  IF NEW.raw_user_meta_data ->> 'requested_role' = 'vendor' THEN
    requested_role := 'vendor'::public.app_role;
  ELSE
    requested_role := 'customer'::public.app_role;
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, requested_role);

  IF requested_role = 'vendor' THEN
    requested_business_name := NULLIF(btrim(NEW.raw_user_meta_data #>> '{requested_business,name}'), '');
    requested_business_category := NULLIF(btrim(NEW.raw_user_meta_data #>> '{requested_business,category}'), '');
    requested_business_location := NULLIF(btrim(NEW.raw_user_meta_data #>> '{requested_business,location}'), '');
    requested_business_description := COALESCE(NEW.raw_user_meta_data #>> '{requested_business,description}', '');
    IF requested_business_name IS NOT NULL AND requested_business_location IS NOT NULL THEN
      INSERT INTO public.businesses (owner_id, slug, name, category, location, description, status)
      VALUES (
        NEW.id,
        COALESCE(NULLIF(trim(both '-' from regexp_replace(lower(requested_business_name), '[^a-z0-9]+', '-', 'g')), ''), 'local-business') || '-' || left(NEW.id::text, 8),
        requested_business_name,
        COALESCE(requested_business_category, 'Local services'),
        requested_business_location,
        requested_business_description,
        'pending'
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE POLICY profiles_admin_read ON public.profiles
FOR SELECT TO authenticated
USING (public.has_role('admin'::public.app_role));

CREATE POLICY inquiries_admin_update ON public.inquiries
FOR UPDATE TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));
CREATE POLICY inquiries_admin_delete ON public.inquiries
FOR DELETE TO authenticated
USING (public.has_role('admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.enforce_business_pending_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role('admin'::public.app_role) THEN
    NEW.status = 'pending';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER business_pending_review_before_insert
BEFORE INSERT ON public.businesses
FOR EACH ROW EXECUTE FUNCTION public.enforce_business_pending_review();