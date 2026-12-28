ALTER TABLE public.products
ADD COLUMN review_state text NOT NULL DEFAULT 'pending'
CHECK (review_state IN ('pending', 'approved', 'rejected'));

DROP POLICY products_public_or_owner_read ON public.products;
CREATE POLICY products_public_or_owner_read ON public.products
FOR SELECT TO anon, authenticated
USING (
  (review_state = 'approved' AND status IN ('active', 'out-of-stock', 'made-to-order') AND EXISTS (
    SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.status = 'approved'
  ))
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
  OR public.has_role('admin'::public.app_role)
);

CREATE POLICY products_admin_review ON public.products
FOR UPDATE TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));

CREATE FUNCTION public.enforce_product_review_state()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role('admin'::public.app_role) THEN
    NEW.review_state = 'pending';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER product_review_before_insert
BEFORE INSERT ON public.products
FOR EACH ROW EXECUTE FUNCTION public.enforce_product_review_state();