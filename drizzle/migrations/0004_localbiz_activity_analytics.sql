CREATE TABLE public.listing_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('business_view', 'product_view')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT listing_events_product_required CHECK ((event_type = 'business_view' AND product_id IS NULL) OR (event_type = 'product_view' AND product_id IS NOT NULL))
);
GRANT SELECT ON public.listing_events TO authenticated;
GRANT INSERT ON public.listing_events TO anon, authenticated;
GRANT ALL ON public.listing_events TO service_role;
ALTER TABLE public.listing_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX listing_events_business_created_idx ON public.listing_events (business_id, created_at);
CREATE INDEX listing_events_product_created_idx ON public.listing_events (product_id, created_at) WHERE product_id IS NOT NULL;
CREATE POLICY listing_events_published_view_insert ON public.listing_events
FOR INSERT TO anon, authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.status = 'approved')
  AND (
    (event_type = 'business_view' AND product_id IS NULL)
    OR EXISTS (
      SELECT 1 FROM public.products p
      JOIN public.businesses b ON b.id = p.business_id
      WHERE p.id = product_id AND p.business_id = listing_events.business_id
        AND p.review_state = 'approved'
        AND p.status IN ('active', 'out-of-stock', 'made-to-order')
        AND b.status = 'approved'
    )
  )
);
CREATE POLICY listing_events_owner_or_admin_read ON public.listing_events
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
  OR public.has_role('admin'::public.app_role)
);