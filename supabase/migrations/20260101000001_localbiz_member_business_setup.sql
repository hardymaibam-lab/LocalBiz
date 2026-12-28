ALTER TABLE public.profiles
ADD COLUMN account_status text NOT NULL DEFAULT 'active'
CHECK (account_status IN ('active', 'suspended'));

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
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'display_name', ''), 'LocalBiz member'));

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

CREATE OR REPLACE FUNCTION public.is_account_active(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT account_status = 'active' FROM public.profiles WHERE id = _user_id), true);
$$;
GRANT EXECUTE ON FUNCTION public.is_account_active(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_profile_account_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND OLD.account_status IS DISTINCT FROM NEW.account_status
     AND NOT public.has_role('admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only an administrator can change account status';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER protect_profile_account_status
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_profile_account_status();

CREATE POLICY profiles_admin_update ON public.profiles
FOR UPDATE TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));

CREATE POLICY roles_admin_insert ON public.user_roles
FOR INSERT TO authenticated
WITH CHECK (public.has_role('admin'::public.app_role));
CREATE POLICY roles_admin_update ON public.user_roles
FOR UPDATE TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));
CREATE POLICY roles_admin_delete ON public.user_roles
FOR DELETE TO authenticated
USING (public.has_role('admin'::public.app_role));

DROP POLICY businesses_vendor_insert ON public.businesses;
CREATE POLICY businesses_vendor_insert ON public.businesses
FOR INSERT TO authenticated
WITH CHECK (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));
DROP POLICY businesses_vendor_update ON public.businesses;
CREATE POLICY businesses_vendor_update ON public.businesses
FOR UPDATE TO authenticated
USING (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()))
WITH CHECK (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));
DROP POLICY businesses_vendor_delete ON public.businesses;
CREATE POLICY businesses_vendor_delete ON public.businesses
FOR DELETE TO authenticated
USING (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));

DROP POLICY products_vendor_insert ON public.products;
CREATE POLICY products_vendor_insert ON public.products
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b
  WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));
DROP POLICY products_vendor_update ON public.products;
CREATE POLICY products_vendor_update ON public.products
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));
DROP POLICY products_vendor_delete ON public.products;
CREATE POLICY products_vendor_delete ON public.products
FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));

DROP POLICY promotions_vendor_insert ON public.promotions;
CREATE POLICY promotions_vendor_insert ON public.promotions
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));
DROP POLICY promotions_vendor_update ON public.promotions;
CREATE POLICY promotions_vendor_update ON public.promotions
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));
DROP POLICY promotions_vendor_delete ON public.promotions;
CREATE POLICY promotions_vendor_delete ON public.promotions
FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role) AND public.is_account_active(auth.uid()));

DROP POLICY inquiries_customer_insert ON public.inquiries;
CREATE POLICY inquiries_customer_insert ON public.inquiries
FOR INSERT TO authenticated
WITH CHECK (customer_id = auth.uid() AND public.is_account_active(auth.uid()));

CREATE POLICY localbiz_media_owner_read ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'localbiz-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY localbiz_media_owner_insert ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'localbiz-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY localbiz_media_owner_update ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'localbiz-media' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'localbiz-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY localbiz_media_owner_delete ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'localbiz-media' AND (storage.foldername(name))[1] = auth.uid()::text);