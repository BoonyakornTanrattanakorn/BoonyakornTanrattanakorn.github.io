import { withBase } from './paths.js';

export const THUMBNAIL_PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">' +
      '<rect width="100%" height="100%" fill="#f3f4f6"/>' +
      '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#9ca3af" font-family="Arial, Helvetica, sans-serif" font-size="36">No image available</text>' +
    '</svg>'
  );

export function isDirectMediaUrl(url) {
  return (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('/')
  );
}

/**
 * Resolves an item's thumbnail URL from a pre-resolved asset URL, external/data URL,
 * optional lookup callback, or a base-prefixed fallback path.
 */
export function resolveThumbnailUrl({
  thumbnail = '',
  thumbnailUrl = '',
  itemId = '',
  mediaBase = '',
  base = '/',
  lookupMedia = null,
} = {}) {
  if (thumbnailUrl && typeof thumbnailUrl === 'string' && thumbnailUrl.trim() !== '') {
    return thumbnailUrl.trim();
  }
  if (!thumbnail || typeof thumbnail !== 'string') {
    return '';
  }
  const trimmed = thumbnail.trim();
  if (!trimmed) return '';
  if (isDirectMediaUrl(trimmed)) {
    return trimmed;
  }
  if (lookupMedia) {
    const found = lookupMedia(trimmed);
    if (found) return found;
  }
  return withBase(`${mediaBase}${itemId ? `${itemId}/` : ''}${trimmed}`, base);
}
