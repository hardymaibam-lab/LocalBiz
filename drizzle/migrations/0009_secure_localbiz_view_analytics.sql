ALTER TABLE public.listing_events
ADD COLUMN viewer_id uuid,
ADD COLUMN dedupe_day date;

REVOKE INSERT ON public.listing_events FROM anon;
GRANT INSERT ON public.listing_events TO authenticated;

DROP POLICY listing_events_published_view_insert ON public.listing_events;
CREATE POLICY listing_events_published_view_insert ON public.listing_events
FOR INSERT TO authenticated
WITH CHECK (
  viewer_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = business_id
      AND b.status = 'approved'
      AND b.owner_id <> auth.uid()
  )
  AND (
    (event_type = 'business_view' AND product_id IS NULL)
    OR EXISTS (
      SELECT 1 FROM public.products p
      JOIN public.businesses b ON b.id = p.business_id
      WHERE p.id = product_id
        AND p.business_id = listing_events.business_id
        AND p.review_state = 'approved'
        AND p.status IN ('active', 'out-of-stock', 'made-to-order')
        AND b.status = 'approved'
        AND b.owner_id <> auth.uid()
    )
  )
);

CREATE OR REPLACE FUNCTION public.normalize_localbiz_listing_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'A signed-in visitor is required to record listing activity';
  END IF;
  NEW.viewer_id := auth.uid();
  NEW.dedupe_day := (now() AT TIME ZONE 'UTC')::date;
  RETURN NEW;
END;
$$;

CREATE TRIGGER normalize_localbiz_listing_event_before_insert
BEFORE INSERT ON public.listing_events
FOR EACH ROW EXECUTE FUNCTION public.normalize_localbiz_listing_event();

CREATE UNIQUE INDEX listing_events_daily_business_viewer_idx
ON public.listing_events (business_id, viewer_id, dedupe_day)
WHERE product_id IS NULL AND viewer_id IS NOT NULL;

CREATE UNIQUE INDEX listing_events_daily_product_viewer_idx
ON public.listing_events (business_id, product_id, viewer_id, dedupe_day)
WHERE product_id IS NOT NULL AND viewer_id IS NOT NULL;