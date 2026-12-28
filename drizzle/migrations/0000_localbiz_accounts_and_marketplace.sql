CREATE TYPE public.app_role AS ENUM ('customer', 'vendor', 'admin');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.has_role(_role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = _role
  );
$$;
GRANT EXECUTE ON FUNCTION public.has_role(public.app_role) TO authenticated;

CREATE TABLE public.businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL,
  location text NOT NULL,
  description text NOT NULL DEFAULT '',
  contact_email text,
  cover_image_url text,
  logo_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.businesses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.businesses TO authenticated;
GRANT ALL ON public.businesses TO service_role;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  image_url text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'out-of-stock', 'made-to-order')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  title text NOT NULL,
  details text NOT NULL DEFAULT '',
  image_url text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused')),
  valid_until date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.promotions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.promotions TO authenticated;
GRANT ALL ON public.promotions TO service_role;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inquiries TO authenticated;
GRANT ALL ON public.inquiries TO service_role;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.handle_localbiz_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'display_name', ''), 'LocalBiz member'));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_localbiz
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_localbiz_signup();

CREATE FUNCTION public.guard_business_review_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND OLD.status IS DISTINCT FROM NEW.status
     AND NOT public.has_role('admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only an administrator can change business review status';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_business_review_status
BEFORE UPDATE ON public.businesses
FOR EACH ROW EXECUTE FUNCTION public.guard_business_review_status();

CREATE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER promotions_updated_at BEFORE UPDATE ON public.promotions
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE POLICY profiles_read_own_or_admin ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid() OR public.has_role('admin'::public.app_role));
CREATE POLICY profiles_update_own ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY roles_read_own_or_admin ON public.user_roles
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.has_role('admin'::public.app_role));
CREATE POLICY roles_self_enroll_non_admin ON public.user_roles
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid() AND role IN ('customer'::public.app_role, 'vendor'::public.app_role));

CREATE POLICY businesses_public_or_owner_read ON public.businesses
FOR SELECT TO anon, authenticated
USING (status = 'approved' OR owner_id = auth.uid() OR public.has_role('admin'::public.app_role));
CREATE POLICY businesses_vendor_insert ON public.businesses
FOR INSERT TO authenticated
WITH CHECK (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role));
CREATE POLICY businesses_vendor_update ON public.businesses
FOR UPDATE TO authenticated
USING (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role))
WITH CHECK (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role));
CREATE POLICY businesses_vendor_delete ON public.businesses
FOR DELETE TO authenticated
USING (owner_id = auth.uid() AND public.has_role('vendor'::public.app_role));
CREATE POLICY businesses_admin_all ON public.businesses
FOR ALL TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));

CREATE POLICY products_public_or_owner_read ON public.products
FOR SELECT TO anon, authenticated
USING (
  (status IN ('active', 'out-of-stock', 'made-to-order') AND EXISTS (
    SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.status = 'approved'
  ))
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
  OR public.has_role('admin'::public.app_role)
);
CREATE POLICY products_vendor_insert ON public.products
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b
  WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role));
CREATE POLICY products_vendor_update ON public.products
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role));
CREATE POLICY products_vendor_delete ON public.products
FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role));
CREATE POLICY products_admin_all ON public.products
FOR ALL TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));

CREATE POLICY promotions_public_or_owner_read ON public.promotions
FOR SELECT TO anon, authenticated
USING (
  (status = 'active' AND (valid_until IS NULL OR valid_until >= CURRENT_DATE) AND EXISTS (
    SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.status = 'approved'
  ))
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
  OR public.has_role('admin'::public.app_role)
);
CREATE POLICY promotions_vendor_insert ON public.promotions
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role));
CREATE POLICY promotions_vendor_update ON public.promotions
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role));
CREATE POLICY promotions_vendor_delete ON public.promotions
FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
) AND public.has_role('vendor'::public.app_role));
CREATE POLICY promotions_admin_all ON public.promotions
FOR ALL TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));

CREATE POLICY inquiries_customer_or_business_read ON public.inquiries
FOR SELECT TO authenticated
USING (
  customer_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
  OR public.has_role('admin'::public.app_role)
);
CREATE POLICY inquiries_customer_insert ON public.inquiries
FOR INSERT TO authenticated
WITH CHECK (customer_id = auth.uid());
CREATE POLICY inquiries_business_update ON public.inquiries
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()
));