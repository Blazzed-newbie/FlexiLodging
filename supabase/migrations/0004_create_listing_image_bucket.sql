-- Public image bucket for property and room listing photos.
-- Upload and deletion use the server-only Storage service credential.
-- Public downloads preserve the current app's publicly visible listing-image behavior.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'flexilodging-images',
    'flexilodging-images',
    true,
    4194304,
    ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO NOTHING;
