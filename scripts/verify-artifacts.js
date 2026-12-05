import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { PROFILE } from '../site/content/profile.js';
import { escapeHtml } from '../site/src/utils/html.js';

export function verifyDistArtifacts({
  distDir = path.join(process.cwd(), 'dist'),
  pages = [],
} = {}) {
  const errors = [];

  if (!fs.existsSync(distDir)) {
    return { valid: false, errors: [`Build artifact directory does not exist: ${distDir}`] };
  }

  // 1. Check all pages derived from route table
  for (const page of pages) {
    const pagePath = path.join(distDir, page.outputPath);
    if (!fs.existsSync(pagePath)) {
      errors.push(`Missing page artifact: ${page.outputPath}`);
      continue;
    }
    if (fs.statSync(pagePath).size === 0) {
      errors.push(`Empty page artifact: ${page.outputPath}`);
      continue;
    }

    const html = fs.readFileSync(pagePath, 'utf8');
    if (!html.toLowerCase().includes('<!doctype html>')) {
      errors.push(`Missing doctype in ${page.outputPath}`);
    }
    if (!html.includes('<meta name="viewport"')) {
      errors.push(`Missing viewport meta tag in ${page.outputPath}`);
    }
    if (!html.includes(escapeHtml(page.title))) {
      errors.push(`Missing expected title in ${page.outputPath}`);
    }
    if (!html.includes("localStorage.getItem('theme')")) {
      errors.push(`Missing pre-paint theme script in ${page.outputPath}`);
    }
    if (!html.includes('id="main-content"') || !html.includes('class="skip-link"')) {
      errors.push(`Missing accessible main landmark or skip link in ${page.outputPath}`);
    }
    if (!html.includes('id="__PORTFOLIO_DATA__"') || !html.includes('id="root"')) {
      errors.push(`Missing hydration data or root element in ${page.outputPath}`);
    }
    if (html.includes('Boonyakorn_Tanrattanakorn_CV')) {
      errors.push(`Forbidden CV reference found in ${page.outputPath}`);
    }
  }

  // 2. Ensure dist/CV does not exist
  const distCvDir = path.join(distDir, 'CV');
  if (fs.existsSync(distCvDir)) {
    errors.push('Forbidden directory dist/CV exists');
  }

  // 3. Check public assets
  const cname = path.join(distDir, 'CNAME');
  if (!fs.existsSync(cname) || fs.statSync(cname).size === 0) {
    errors.push('Missing or empty dist/CNAME');
  }
  const favicon = path.join(distDir, 'favicon.svg');
  if (!fs.existsSync(favicon) || fs.statSync(favicon).size === 0) {
    errors.push('Missing or empty dist/favicon.svg');
  }
  const avatar = path.join(distDir, PROFILE.avatar.src);
  if (!fs.existsSync(avatar) || fs.statSync(avatar).size === 0) {
    errors.push(`Missing or empty dist/${PROFILE.avatar.src}`);
  }
  const meshopt = path.join(distDir, 'assets', 'vendor', 'meshopt_decoder.js');
  if (!fs.existsSync(meshopt) || fs.statSync(meshopt).size === 0) {
    errors.push('Missing or empty dist/assets/vendor/meshopt_decoder.js');
  }

  // 4. Ensure no temporary or source files leaked into dist
  function checkForbiddenFiles(dir) {
    for (const item of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        if (item === 'node_modules' || item === 'dist-ssr' || item === '.git') {
          errors.push(`Forbidden directory leaked into dist: ${item}`);
        } else {
          checkForbiddenFiles(fullPath);
        }
      } else {
        if (item.endsWith('.jsx') || item.includes('.test.') || item === 'package.json') {
          errors.push(`Forbidden source file leaked into dist: ${fullPath}`);
        } else if (item.endsWith('.html')) {
          const content = fs.readFileSync(fullPath, 'utf8');
          if (content.includes('Boonyakorn_Tanrattanakorn_CV')) {
            errors.push(`Forbidden CV reference found in ${fullPath}`);
          }
        }
      }
    }
  }
  checkForbiddenFiles(distDir);

  return {
    valid: errors.length === 0,
    errors,
  };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('scripts/verify-artifacts.js')) {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { getAllPages } = await vite.ssrLoadModule('/site/src/routes.js');
    const result = verifyDistArtifacts({ pages: getAllPages() });
    if (!result.valid) {
      console.error('Artifact verification failed:');
      for (const err of result.errors) {
        console.error(` - ${err}`);
      }
      process.exitCode = 1;
    } else {
      console.log('Artifact verification passed! All required production artifacts are present and clean.');
    }
  } finally {
    await vite.close();
  }
}
