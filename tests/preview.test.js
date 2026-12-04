import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createPreviewServer } from '../scripts/preview.js';
import { PROFILE } from '../site/content/profile.js';
import { withBase } from '../site/src/utils/paths.js';

describe('static preview server and URL compatibility', () => {
  let serverSub;
  let serverRoot;
  const portSub = 4180;
  const portRoot = 4181;

  beforeAll(async () => {
    await new Promise((resolve) => {
      serverSub = createPreviewServer({ base: '/sub/', port: portSub });
      serverSub.listen(portSub, resolve);
    });
    await new Promise((resolve) => {
      serverRoot = createPreviewServer({ base: '/', port: portRoot });
      serverRoot.listen(portRoot, resolve);
    });
  });

  afterAll(async () => {
    await new Promise((resolve) => serverSub.close(resolve));
    await new Promise((resolve) => serverRoot.close(resolve));
  });

  describe('Base /sub/', () => {
    it('serves homepage at /sub/ with initial rendered HTML', async () => {
      const res = await fetch(`http://localhost:${portSub}/sub/`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain('Boonyakorn Tanrattanakorn');
      expect(text).toContain('id="__PORTFOLIO_DATA__"');
      expect(text).toContain('data-component="home"');
    });

    it('serves homepage at /sub/index.html with matching content', async () => {
      const res = await fetch(`http://localhost:${portSub}/sub/index.html`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain('Boonyakorn Tanrattanakorn');
    });

    it('redirects / to /sub/', async () => {
      const res = await fetch(`http://localhost:${portSub}/`, { redirect: 'manual' });
      expect(res.status).toBe(302);
      expect(res.headers.get('location')).toBe('/sub/');
    });

    it('serves main pages like /sub/profile.html', async () => {
      const res = await fetch(`http://localhost:${portSub}/sub/profile.html`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain('Profile — Boonyakorn Tanrattanakorn');
    });

    it('serves nested project directory and explicit index.html identically', async () => {
      const dirRes = await fetch(`http://localhost:${portSub}/sub/projects/cursr-iv/`);
      const fileRes = await fetch(`http://localhost:${portSub}/sub/projects/cursr-iv/index.html`);
      expect(dirRes.status).toBe(200);
      expect(fileRes.status).toBe(200);
      const dirText = await dirRes.text();
      const fileText = await fileRes.text();
      expect(dirText).toBe(fileText);
      expect(dirText).toContain('Project CURSR-IV');
    });

    it('redirects directory path without trailing slash to trailing slash', async () => {
      const res = await fetch(`http://localhost:${portSub}/sub/projects/cursr-iv`, {
        redirect: 'manual',
      });
      expect(res.status).toBe(302);
      expect(res.headers.get('location')).toBe('/sub/projects/cursr-iv/');
    });

    it('returns 404 for unknown path under base with static 404 page', async () => {
      const res = await fetch(`http://localhost:${portSub}/sub/non-existent-page.html`);
      expect(res.status).toBe(404);
      const text = await res.text();
      expect(text).toContain('404 — Page Not Found');
    });

    it('returns 404 for paths outside base', async () => {
      const res = await fetch(`http://localhost:${portSub}/random-outside-path`);
      expect(res.status).toBe(404);
    });

    it('serves CV HTML and PDF documents', async () => {
      const htmlRes = await fetch(
        `http://localhost:${portSub}${withBase(PROFILE.cv.html, '/sub/')}`
      );
      expect(htmlRes.status).toBe(200);
      const pdfRes = await fetch(
        `http://localhost:${portSub}${withBase(PROFILE.cv.pdf, '/sub/')}`
      );
      expect(pdfRes.status).toBe(200);
      expect(pdfRes.headers.get('content-type')).toBe('application/pdf');
    });
  });

  describe('Base / (Root hosted)', () => {
    it('serves homepage directly at /', async () => {
      const res = await fetch(`http://localhost:${portRoot}/`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain('Boonyakorn Tanrattanakorn');
    });

    it('serves nested project at /projects/cursr-iv/', async () => {
      const res = await fetch(`http://localhost:${portRoot}/projects/cursr-iv/`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain('Project CURSR-IV');
    });

    it('returns 404 on missing path', async () => {
      const res = await fetch(`http://localhost:${portRoot}/missing`);
      expect(res.status).toBe(404);
      const text = await res.text();
      expect(text).toContain('404 — Page Not Found');
    });
  });
});
