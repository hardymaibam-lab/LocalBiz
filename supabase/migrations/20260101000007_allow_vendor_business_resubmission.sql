CREATE OR REPLACE FUNCTION public.guard_business_review_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND OLD.status IS DISTINCT FROM NEW.status
     AND NOT public.has_role('admin'::public.app_role)
     AND (NEW.status <> 'pending' OR OLD.owner_id <> auth.uid()) THEN
    RAISE EXCEPTION 'Only an administrator can approve, reject, or suspend a business';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;