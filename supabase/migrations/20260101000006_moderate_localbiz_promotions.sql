ALTER TABLE public.promotions
ADD COLUMN review_state text NOT NULL DEFAULT 'pending'
CHECK (review_state IN ('pending', 'approved', 'rejected', 'suspended'));

CREATE OR REPLACE FUNCTION public.enforce_promotion_review_state()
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

CREATE TRIGGER promotion_review_before_insert_or_update
BEFORE INSERT OR UPDATE ON public.promotions
FOR EACH ROW EXECUTE FUNCTION public.enforce_promotion_review_state();

DROP POLICY promotions_public_or_owner_read ON public.promotions;
CREATE POLICY promotions_public_or_owner_read ON public.promotions
FOR SELECT TO anon, authenticated
USING (
  (review_state = 'approved' AND status = 'active' AND (valid_until IS NULL OR valid_until >= CURRENT_DATE) AND EXISTS (
    SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.status = 'approved'
  ))
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
  OR public.has_role('admin'::public.app_role)
);

CREATE POLICY promotions_admin_review ON public.promotions
FOR UPDATE TO authenticated
USING (public.has_role('admin'::public.app_role))
WITH CHECK (public.has_role('admin'::public.app_role));