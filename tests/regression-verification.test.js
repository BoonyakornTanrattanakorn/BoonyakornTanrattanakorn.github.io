import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getAllPages, getMainPages, getProjectPages } from '../site/src/routes.js';
import { ALL_PROJECTS } from '../site/src/content/index.js';
import { verifyDistArtifacts } from '../scripts/verify-artifacts.js';
import { escapeHtml } from '../site/src/utils/html.js';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const hasDist = fs.existsSync(distDir);

describe('Portfolio Architecture and Build Artifacts', () => {
  it('derives complete page manifest from main routes and project content', () => {
    const mainPages = getMainPages();
    const projectPages = getProjectPages();
    const allPages = getAllPages();

    expect(projectPages.length).toBe(ALL_PROJECTS.length);
    expect(allPages.length).toBe(mainPages.length + ALL_PROJECTS.length);
  });

  it('keeps site source tree free of legacy HTML entrypoints and scripts', () => {
    expect(fs.existsSync(path.join(root, 'site', 'index.html'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'site', 'profile.html'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'site', 'projects.html'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'site', 'websites.html'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'site', 'sidebar.html'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'site', 'assets', 'js'))).toBe(false);
  });

  describe.skipIf(!hasDist)('Built dist/ artifact verification', () => {
    it('passes comprehensive artifact integrity verification', () => {
      const result = verifyDistArtifacts({ distDir, pages: getAllPages() });
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('renders prerendered semantic markup across all static HTML pages', () => {
      const allPages = getAllPages();

      for (const page of allPages) {
        const htmlPath = path.join(distDir, page.outputPath);
        expect(fs.existsSync(htmlPath), `File exists: ${page.outputPath}`).toBe(true);

        const html = fs.readFileSync(htmlPath, 'utf8');
        expect(html.toLowerCase()).toContain('<!doctype html>');
        expect(html).toContain('<meta name="viewport"');
        expect(html).toContain(escapeHtml(page.title));
        expect(html).toContain("localStorage.getItem('theme')");
        expect(html).toContain("document.documentElement.setAttribute('data-theme'");
        expect(html).toContain('<a href="#main-content" class="skip-link">Skip to main content</a>');
        expect(html).toContain('id="main-content"');
        expect(html).toContain('id="__PORTFOLIO_DATA__"');
        expect(html).toContain('<div id="root">');
        expect(html).toContain('class="portfolio-app"');
      }
    });
  });
});
