-- Listing images are private. Application handlers issue time-limited signed URLs
-- only after checking public listing eligibility or authenticated owner/admin access.
UPDATE storage.buckets
SET public = false
WHERE id = 'flexilodging-images';
