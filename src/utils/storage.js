import { supabase } from '../lib/supabase';

const BUCKET = 'community-media';
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;

export async function uploadCommunityImage(file, folder) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!file) {
    throw new Error('No image selected.');
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Please upload a JPG, JPEG, PNG, or WebP image.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image size must be 5 MB or smaller.');
  }

  const normalizedType = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  const cleanName = (file.name || 'image.jpg')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-');
  const uniqueId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${folder}/${uniqueId}-${cleanName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: normalizedType, upsert: false });

  if (uploadError) {
    throw new Error(uploadError.message || 'Image upload failed.');
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data?.publicUrl || '';
}

export async function deleteCommunityImageByUrl(publicUrl) {
  if (!supabase || !publicUrl) return;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return;
  const objectPath = decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0]);
  if (!objectPath) return;
  try {
    await supabase.storage.from(BUCKET).remove([objectPath]);
  } catch {
    // non-fatal cleanup error
  }
}

export function handleStorageImageError(event) {
  const img = event?.currentTarget;
  if (!img || img.dataset.proxyTried === '1') return;
  const src = img.getAttribute('src') || img.src || '';
  const marker = '/storage/v1/object/public/';
  const idx = src.indexOf(marker);
  if (idx === -1 || src.startsWith('/api/sb')) return;
  img.dataset.proxyTried = '1';
  img.src = `/api/sb${src.slice(idx)}`;
}
