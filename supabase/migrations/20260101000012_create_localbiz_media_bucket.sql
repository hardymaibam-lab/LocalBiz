INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('localbiz-media', 'localbiz-media', false, 10485760, ARRAY['image/*'])
ON CONFLICT (id) DO NOTHING;
