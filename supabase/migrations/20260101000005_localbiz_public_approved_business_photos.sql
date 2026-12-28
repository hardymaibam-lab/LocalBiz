CREATE POLICY localbiz_public_approved_business_media_read ON storage.objects
FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'localbiz-media'
  AND EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id::text = (storage.foldername(name))[2]
      AND b.status = 'approved'
  )
);