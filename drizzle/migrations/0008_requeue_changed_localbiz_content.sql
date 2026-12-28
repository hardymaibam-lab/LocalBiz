CREATE OR REPLACE FUNCTION public.enforce_business_pending_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role('admin'::public.app_role) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status = 'pending';
    ELSIF OLD.name IS DISTINCT FROM NEW.name
       OR OLD.category IS DISTINCT FROM NEW.category
       OR OLD.location IS DISTINCT FROM NEW.location
       OR OLD.description IS DISTINCT FROM NEW.description
       OR OLD.contact_email IS DISTINCT FROM NEW.contact_email
       OR OLD.cover_image_url IS DISTINCT FROM NEW.cover_image_url
       OR OLD.logo_url IS DISTINCT FROM NEW.logo_url THEN
      NEW.status = 'pending';
    END IF;
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER business_pending_review_before_insert ON public.businesses;
CREATE TRIGGER business_pending_review_before_insert_or_update
BEFORE INSERT OR UPDATE ON public.businesses
FOR EACH ROW EXECUTE FUNCTION public.enforce_business_pending_review();

CREATE OR REPLACE FUNCTION public.enforce_product_review_state()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role('admin'::public.app_role) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.review_state = 'pending';
    ELSE
      IF NEW.review_state IS DISTINCT FROM OLD.review_state THEN
        NEW.review_state = OLD.review_state;
      END IF;
      IF OLD.name IS DISTINCT FROM NEW.name
         OR OLD.category IS DISTINCT FROM NEW.category
         OR OLD.description IS DISTINCT FROM NEW.description
         OR OLD.price IS DISTINCT FROM NEW.price
         OR OLD.image_url IS DISTINCT FROM NEW.image_url THEN
        NEW.review_state = 'pending';
      END IF;
    END IF;
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_promotion_review_state()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role('admin'::public.app_role) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.review_state = 'pending';
    ELSE
      IF NEW.review_state IS DISTINCT FROM OLD.review_state THEN
        NEW.review_state = OLD.review_state;
      END IF;
      IF OLD.title IS DISTINCT FROM NEW.title
         OR OLD.details IS DISTINCT FROM NEW.details
         OR OLD.image_url IS DISTINCT FROM NEW.image_url
         OR OLD.valid_until IS DISTINCT FROM NEW.valid_until THEN
        NEW.review_state = 'pending';
      END IF;
    END IF;
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;