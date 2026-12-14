-- AI Studio (2026-12-14): the dashboard uploads before/after films (mp4 / webm, up to 50 MB) to portfolio-media.
-- Images stay allowed; writes stay admin-only through the existing storage policies. Applied 2026-12-14.
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm']
where id = 'portfolio-media';
