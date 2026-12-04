import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createPreviewServer } from '../scripts/preview.js';
import { PROFILE } from '../site/content/profile.js';
import { withBase } from '../site/src/utils/paths.js';

describe('static preview server and URL compatibility', () => {
  let serverSub;
  let serverRoot;
  let portSub;
  let portRoot;
  let fixtureDir;

  beforeAll(async () => {
    fixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-preview-test-'));

    const writeFixture = (relPath, content) => {
      const fullPath = path.join(fixtureDir, relPath);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content, 'utf8');
    };

    writeFixture(
      'index.html',
      `<!doctype html><html><body><div id="root"><div class="portfolio-app" data-component="home">${PROFILE.name}</div></div><script id="__PORTFOLIO_DATA__" type="application/json">{}</script></body></html>`
    );
    writeFixture(
      'profile.html',
      `<!doctype html><html><head><title>Profile — ${PROFILE.name}</title></head><body>Profile</body></html>`
    );
    writeFixture(
      'projects/cursr-iv/index.html',
      '<!doctype html><html><body>Project CURSR-IV</body></html>'
    );
    writeFixture('404.html', '<!doctype html><html><body>404 — Page Not Found</body></html>');
    writeFixture(PROFILE.cv.html, `<!doctype html><html><body>${PROFILE.name} CV</body></html>`);
    writeFixture(PROFILE.cv.pdf, '%PDF-1.4\n%test\n');

    await new Promise((resolve) => {
      serverSub = createPreviewServer({ base: '/sub/', port: 0, distDir: fixtureDir });
      serverSub.listen(0, '127.0.0.1', () => {
        portSub = serverSub.address().port;
        resolve();
      });
    });
    await new Promise((resolve) => {
      serverRoot = createPreviewServer({ base: '/', port: 0, distDir: fixtureDir });
      serverRoot.listen(0, '127.0.0.1', () => {
        portRoot = serverRoot.address().port;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise((resolve) => serverSub.close(resolve));
    await new Promise((resolve) => serverRoot.close(resolve));
    if (fixtureDir) {
      fs.rmSync(fixtureDir, { recursive: true, force: true });
    }
  });

  describe('Base /sub/', () => {
    it('serves homepage at /sub/ with initial rendered HTML', async () => {
      const res = await fetch(`http://127.0.0.1:${portSub}/sub/`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain(PROFILE.name);
      expect(text).toContain('id="__PORTFOLIO_DATA__"');
      expect(text).toContain('data-component="home"');
    });

    it('serves homepage at /sub/index.html with matching content', async () => {
      const res = await fetch(`http://127.0.0.1:${portSub}/sub/index.html`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain(PROFILE.name);
    });

    it('redirects / to /sub/', async () => {
      const res = await fetch(`http://127.0.0.1:${portSub}/`, { redirect: 'manual' });
      expect(res.status).toBe(302);
      expect(res.headers.get('location')).toBe('/sub/');
    });

    it('serves main pages like /sub/profile.html', async () => {
      const res = await fetch(`http://127.0.0.1:${portSub}/sub/profile.html`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain(`Profile — ${PROFILE.name}`);
    });

    it('serves nested project directory and explicit index.html identically', async () => {
      const dirRes = await fetch(`http://127.0.0.1:${portSub}/sub/projects/cursr-iv/`);
      const fileRes = await fetch(`http://127.0.0.1:${portSub}/sub/projects/cursr-iv/index.html`);
      expect(dirRes.status).toBe(200);
      expect(fileRes.status).toBe(200);
      const dirText = await dirRes.text();
      const fileText = await fileRes.text();
      expect(dirText).toBe(fileText);
      expect(dirText).toContain('Project CURSR-IV');
    });

    it('redirects directory path without trailing slash to trailing slash', async () => {
      const res = await fetch(`http://127.0.0.1:${portSub}/sub/projects/cursr-iv`, {
        redirect: 'manual',
      });
      expect(res.status).toBe(302);
      expect(res.headers.get('location')).toBe('/sub/projects/cursr-iv/');
    });

    it('returns 404 for unknown path under base with static 404 page', async () => {
      const res = await fetch(`http://127.0.0.1:${portSub}/sub/non-existent-page.html`);
      expect(res.status).toBe(404);
      const text = await res.text();
      expect(text).toContain('404 — Page Not Found');
    });

    it('returns 404 for paths outside base', async () => {
      const res = await fetch(`http://127.0.0.1:${portSub}/random-outside-path`);
      expect(res.status).toBe(404);
    });

    it('serves CV HTML and PDF documents', async () => {
      const htmlRes = await fetch(
        `http://127.0.0.1:${portSub}${withBase(PROFILE.cv.html, '/sub/')}`
      );
      expect(htmlRes.status).toBe(200);
      const pdfRes = await fetch(
        `http://127.0.0.1:${portSub}${withBase(PROFILE.cv.pdf, '/sub/')}`
      );
      expect(pdfRes.status).toBe(200);
      expect(pdfRes.headers.get('content-type')).toBe('application/pdf');
    });
  });

  describe('Base / (Root hosted)', () => {
    it('serves homepage directly at /', async () => {
      const res = await fetch(`http://127.0.0.1:${portRoot}/`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain(PROFILE.name);
    });

    it('serves nested project at /projects/cursr-iv/', async () => {
      const res = await fetch(`http://127.0.0.1:${portRoot}/projects/cursr-iv/`);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toContain('Project CURSR-IV');
    });

    it('returns 404 on missing path', async () => {
      const res = await fetch(`http://127.0.0.1:${portRoot}/missing`);
      expect(res.status).toBe(404);
      const text = await res.text();
      expect(text).toContain('404 — Page Not Found');
    });
  });
});
