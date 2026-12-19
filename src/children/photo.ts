/**
 * Phone photos are 2-5 MB, which is too much to keep in a row and too slow to
 * upload on a phone connection. Shrink to a square-ish JPEG data URL (about
 * 20-60 KB) so the photo lives with the child row and needs no storage bucket.
 */
export async function photoToDataUrl(file: File, maxSide = 512, quality = 0.8): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.drawImage(bitmap, 0, 0, width, height);
  if ('close' in bitmap) bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
}
