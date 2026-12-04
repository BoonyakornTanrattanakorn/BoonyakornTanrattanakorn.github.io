/**
 * Search-engine helpers used by the static build: structured data, sitemap, robots.txt.
 */

import { SITE_ORIGIN, withBase } from './paths.js';
import { escapeJsonForScript } from './html.js';

export function absoluteUrl(path, base = '/') {
  return `${SITE_ORIGIN}${withBase(path, base)}`;
}

/** Public URL for a page, using the directory form for index.html outputs. */
export function pageUrl(outputPath, base = '/') {
  const path = outputPath.replace(/(^|\/)index\.html$/, '$1');
  return absoluteUrl(path, base);
}

/** schema.org Person + WebSite graph so search engines tie the site to the person's name. */
export function buildPersonJsonLd(profile, base = '/') {
  const homeUrl = absoluteUrl('', base);
  const personId = `${homeUrl}#person`;
  const graph = [
    {
      '@type': 'Person',
      '@id': personId,
      name: profile.name,
      url: homeUrl,
      image: absoluteUrl(profile.avatar.src, base),
      description: profile.profileBio,
      jobTitle: `${profile.department} Student`,
      email: `mailto:${profile.email}`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: profile.location.split(',')[0].trim(),
        addressCountry: 'TH',
      },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: profile.institution,
      },
      knowsAbout: ['Embedded Systems', 'FPGA', 'STM32', 'ESP32', 'PCB Design', 'Full-Stack Web Development'],
      sameAs: Object.values(profile.social),
    },
    {
      '@type': 'WebSite',
      '@id': `${homeUrl}#website`,
      url: homeUrl,
      name: profile.name,
      author: { '@id': personId },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${homeUrl}#profilepage`,
      url: homeUrl,
      name: `${profile.name} — Portfolio`,
      mainEntity: { '@id': personId },
    },
  ];
  return `<script type="application/ld+json">${escapeJsonForScript({
    '@context': 'https://schema.org',
    '@graph': graph,
  })}</script>`;
}

export function buildSitemap(pages, base = '/', extraPaths = []) {
  const urls = [
    ...pages.filter((p) => !p.noindex).map((p) => pageUrl(p.outputPath, base)),
    ...extraPaths.map((p) => absoluteUrl(p, base)),
  ];
  const entries = urls.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

export function buildRobots(base = '/') {
  return `User-agent: *
Allow: /

Sitemap: ${absoluteUrl('sitemap.xml', base)}
`;
}
