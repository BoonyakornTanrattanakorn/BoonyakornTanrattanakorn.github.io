import { describe, it, expect } from 'vitest';
import { PROFILE } from '../site/content/profile.js';
import { getAllPages } from '../site/src/routes.js';
import { buildPersonJsonLd, buildRobots, buildSitemap, pageUrl } from '../site/src/utils/seo.js';

describe('seo helpers', () => {
  it('uses directory URLs for index pages', () => {
    expect(pageUrl('index.html')).toBe('https://boonyakorntanrattanakorn.github.io/');
    expect(pageUrl('projects/cursr-iv/index.html')).toBe(
      'https://boonyakorntanrattanakorn.github.io/projects/cursr-iv/'
    );
    expect(pageUrl('cv.html')).toBe('https://boonyakorntanrattanakorn.github.io/cv.html');
  });

  it('emits a Person JSON-LD graph linked to social profiles', () => {
    const tag = buildPersonJsonLd(PROFILE);
    const json = JSON.parse(tag.replace(/^<script[^>]*>|<\/script>$/g, ''));
    const person = json['@graph'].find((n) => n['@type'] === 'Person');
    expect(person.name).toBe(PROFILE.name);
    expect(person.sameAs).toEqual(expect.arrayContaining(Object.values(PROFILE.social)));
  });

  it('lists indexable pages in the sitemap and skips noindex ones', () => {
    const xml = buildSitemap(getAllPages(), '/', [PROFILE.cv.pdf]);
    expect(xml).toContain('<loc>https://boonyakorntanrattanakorn.github.io/</loc>');
    expect(xml).toContain('/projects/cursr-iv/</loc>');
    expect(xml).toContain(PROFILE.cv.pdf);
    expect(xml).not.toContain('404.html');
  });

  it('points robots.txt at the sitemap', () => {
    expect(buildRobots()).toContain('Sitemap: https://boonyakorntanrattanakorn.github.io/sitemap.xml');
  });
});
