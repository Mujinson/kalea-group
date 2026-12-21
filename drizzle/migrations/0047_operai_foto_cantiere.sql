CREATE POLICY "Assigned workers add site media"
ON public.site_media
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.site_workers sw
    WHERE sw.site_id = site_media.site_id
      AND sw.worker_user_id = (SELECT auth.uid())
      AND COALESCE(sw.is_active, true) = true
  )
);

CREATE POLICY "Assigned workers upload site media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'site-media'
  AND EXISTS (
    SELECT 1 FROM public.site_workers sw
    WHERE sw.site_id::text = (storage.foldername(name))[1]
      AND sw.worker_user_id = (SELECT auth.uid())
      AND COALESCE(sw.is_active, true) = true
  )
);