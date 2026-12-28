CREATE TABLE public.saved_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT saved_listings_one_target CHECK ((business_id IS NOT NULL AND product_id IS NULL) OR (business_id IS NULL AND product_id IS NOT NULL))
);
GRANT SELECT, INSERT, DELETE ON public.saved_listings TO authenticated;
GRANT ALL ON public.saved_listings TO service_role;
ALTER TABLE public.saved_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY saved_listings_owner_read ON public.saved_listings
FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY saved_listings_owner_insert ON public.saved_listings
FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY saved_listings_owner_delete ON public.saved_listings
FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE UNIQUE INDEX saved_listings_business_owner_unique
ON public.saved_listings (user_id, business_id) WHERE business_id IS NOT NULL;
CREATE UNIQUE INDEX saved_listings_product_owner_unique
ON public.saved_listings (user_id, product_id) WHERE product_id IS NOT NULL;