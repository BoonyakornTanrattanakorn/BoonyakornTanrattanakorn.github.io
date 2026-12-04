import { aggregateSkills } from '../features/collections/selectors.js';

const projectMetaModules = import.meta.glob('../../content/projects/*/meta.json', {
  eager: true,
  import: 'default',
});
const projectBodyModules = import.meta.glob('../../content/projects/*/Body.jsx', {
  eager: true,
  import: 'default',
});
const projectMediaModules = import.meta.glob(
  '../../content/projects/*/*.{png,jpg,jpeg,gif,webp,svg,glb,mp4,webm}',
  { eager: true, query: '?url', import: 'default' }
);

const websiteMetaModules = import.meta.glob('../../content/websites/*/meta.json', {
  eager: true,
  import: 'default',
});
const websiteMediaModules = import.meta.glob(
  '../../content/websites/*/*.{png,jpg,jpeg,gif,webp,svg}',
  { eager: true, query: '?url', import: 'default' }
);

function buildMediaMap(modules, collectionName) {
  const map = {};
  const pattern = new RegExp(`/${collectionName}/([^/]+)/([^/]+)$`);
  for (const [modulePath, url] of Object.entries(modules)) {
    const match = modulePath.match(pattern);
    if (!match) continue;
    const [, itemId, filename] = match;
    if (!map[itemId]) map[itemId] = {};
    map[itemId][filename] = url;
  }
  return map;
}

export const PROJECT_MEDIA = buildMediaMap(projectMediaModules, 'projects');
export const WEBSITE_MEDIA = buildMediaMap(websiteMediaModules, 'websites');

export const PROJECT_BODIES = {};
for (const [modulePath, BodyComponent] of Object.entries(projectBodyModules)) {
  const match = modulePath.match(/\/projects\/([^/]+)\/Body\.jsx$/);
  if (match) {
    PROJECT_BODIES[match[1]] = BodyComponent;
  }
}

export function getProjectMedia(slug, filename) {
  if (!filename) return '';
  return PROJECT_MEDIA[slug]?.[filename] || '';
}

export function createProjectMedia(slug) {
  return (filename) => getProjectMedia(slug, filename);
}

export function getWebsiteMedia(id, filename) {
  if (!filename) return '';
  return WEBSITE_MEDIA[id]?.[filename] || '';
}

function compareByOrder(a, b) {
  const orderA = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
  const orderB = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
  if (orderA !== orderB) return orderA - orderB;
  return String(a.id || a.slug).localeCompare(String(b.id || b.slug));
}

function resolveItemThumbnailUrl(mediaMap, id, thumbnail) {
  if (!thumbnail || typeof thumbnail !== 'string') return '';
  const trimmed = thumbnail.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return mediaMap[id]?.[trimmed] || '';
}

export const PROJECT_METAS = {};
export const ALL_PROJECTS = Object.entries(projectMetaModules)
  .map(([modulePath, meta]) => {
    const match = modulePath.match(/\/projects\/([^/]+)\/meta\.json$/);
    if (!match) return null;
    const slug = match[1];
    const record = {
      id: slug,
      slug,
      ...meta,
      thumbnailUrl: resolveItemThumbnailUrl(PROJECT_MEDIA, slug, meta.thumbnail),
    };
    PROJECT_METAS[slug] = record;
    return record;
  })
  .filter(Boolean)
  .sort(compareByOrder);

export const WEBSITE_METAS = {};
export const ALL_WEBSITES = Object.entries(websiteMetaModules)
  .map(([modulePath, meta]) => {
    const match = modulePath.match(/\/websites\/([^/]+)\/meta\.json$/);
    if (!match) return null;
    const id = match[1];
    const record = {
      id,
      ...meta,
      thumbnailUrl: resolveItemThumbnailUrl(WEBSITE_MEDIA, id, meta.thumbnail),
    };
    WEBSITE_METAS[id] = record;
    return record;
  })
  .filter(Boolean)
  .sort(compareByOrder);

export const ALL_SKILLS = aggregateSkills(ALL_PROJECTS);
