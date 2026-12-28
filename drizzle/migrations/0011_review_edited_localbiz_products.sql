CREATE TRIGGER product_review_before_update
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.enforce_product_review_state();