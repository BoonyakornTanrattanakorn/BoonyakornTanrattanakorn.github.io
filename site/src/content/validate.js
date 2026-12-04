import {
  ALL_PROJECTS,
  ALL_WEBSITES,
  PROJECT_BODIES,
  PROJECT_MEDIA,
  WEBSITE_MEDIA,
} from './index.js';

export const VALID_WEBSITE_STATUSES = ['live', 'wip', 'archived'];

export function validateMetadataRecord(
  item,
  { isWebsite = false, mediaFiles = null, requireOrder = false } = {}
) {
  const errors = [];

  if (!item || typeof item !== 'object') {
    return ['Item metadata must be an object'];
  }

  if (requireOrder) {
    if (typeof item.order !== 'number' || !Number.isFinite(item.order)) {
      errors.push('Missing or non-numeric required field "order"');
    }
  }

  // Common required string fields
  const requiredFields = ['title', 'role', 'date', 'organization', 'summary'];
  for (const field of requiredFields) {
    if (!item[field] || typeof item[field] !== 'string' || item[field].trim() === '') {
      errors.push(`Missing or empty required string field "${field}"`);
    }
  }

  // Tags
  if (!Array.isArray(item.tags)) {
    errors.push('Field "tags" must be an array');
  } else {
    for (const tag of item.tags) {
      if (typeof tag !== 'string' || tag.trim() === '') {
        errors.push(`Invalid tag entry: "${tag}". Tags must be non-empty strings.`);
      }
    }
  }

  // Website-specific checks
  if (isWebsite) {
    if (!item.url || typeof item.url !== 'string') {
      errors.push('Website missing required field "url"');
    } else {
      try {
        const parsed = new URL(item.url);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.push(`Invalid website URL protocol: "${item.url}". Must be http or https.`);
        }
      } catch (e) {
        errors.push(`Malformed website URL: "${item.url}" (${e.message})`);
      }
    }

    if (!item.status || !VALID_WEBSITE_STATUSES.includes(String(item.status).toLowerCase())) {
      errors.push(
        `Invalid website status: "${item.status}". Allowed values: ${VALID_WEBSITE_STATUSES.join(', ')}`
      );
    }
  }

  // Thumbnail check (allow intentionally empty strings)
  if (item.thumbnail && typeof item.thumbnail === 'string' && item.thumbnail.trim() !== '') {
    const thumb = item.thumbnail.trim();
    if (
      mediaFiles &&
      !thumb.startsWith('http://') &&
      !thumb.startsWith('https://') &&
      !thumb.startsWith('data:') &&
      !thumb.startsWith('/')
    ) {
      if (!mediaFiles[thumb]) {
        errors.push(`Referenced thumbnail file does not exist: "${thumb}"`);
      }
    }
  }

  return errors;
}

export function validateAllContent({
  projects = ALL_PROJECTS,
  websites = ALL_WEBSITES,
  projectBodies = PROJECT_BODIES,
  projectMedia = PROJECT_MEDIA,
  websiteMedia = WEBSITE_MEDIA,
} = {}) {
  const errors = [];

  if (!Array.isArray(projects) || projects.length === 0) {
    errors.push('Projects collection must be a non-empty array');
  }
  if (!Array.isArray(websites) || websites.length === 0) {
    errors.push('Websites collection must be a non-empty array');
  }

  const seenIds = new Set();
  for (const project of projects) {
    const slug = project.slug || project.id;
    if (seenIds.has(slug)) {
      errors.push(`Duplicate ID detected: "${slug}"`);
    }
    seenIds.add(slug);

    if (!projectBodies[slug]) {
      errors.push(`Project "${slug}": Missing Body.jsx component`);
    }

    const recordErrors = validateMetadataRecord(project, {
      isWebsite: false,
      mediaFiles: projectMedia[slug] || {},
      requireOrder: true,
    });
    for (const err of recordErrors) {
      errors.push(`Project "${slug}": ${err}`);
    }
  }

  for (const website of websites) {
    const id = website.id;
    if (seenIds.has(id)) {
      errors.push(`Duplicate ID detected: "${id}"`);
    }
    seenIds.add(id);

    const recordErrors = validateMetadataRecord(website, {
      isWebsite: true,
      mediaFiles: websiteMedia[id] || {},
      requireOrder: true,
    });
    for (const err of recordErrors) {
      errors.push(`Website "${id}": ${err}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    counts: {
      projects: projects.length,
      websites: websites.length,
    },
  };
}
