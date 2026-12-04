import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { getMainPages, getProjectPages } from '../site/src/pages.js';

export function verifyDistArtifacts({
  distDir = path.join(process.cwd(), 'dist'),
  projects = [],
} = {}) {
  const errors = [];

  if (!fs.existsSync(distDir)) {
    return { valid: false, errors: [`Build artifact directory does not exist: ${distDir}`] };
  }

  // 1. Check all main pages
  const mainPages = getMainPages();
  for (const page of mainPages) {
    const pagePath = path.join(distDir, page.outputPath);
    if (!fs.existsSync(pagePath)) {
      errors.push(`Missing main page artifact: ${page.outputPath}`);
    } else if (fs.statSync(pagePath).size === 0) {
      errors.push(`Empty main page artifact: ${page.outputPath}`);
    }
  }

  // 2. Check all project pages
  const projectPages = getProjectPages(projects);
  for (const p of projectPages) {
    const pagePath = path.join(distDir, p.outputPath);
    if (!fs.existsSync(pagePath)) {
      errors.push(`Missing project page artifact: ${p.outputPath}`);
    } else if (fs.statSync(pagePath).size === 0) {
      errors.push(`Empty project page artifact: ${p.outputPath}`);
    }
  }

  // 3. Check CV artifacts
  const cvHtml = path.join(distDir, 'CV', 'Boonyakorn_Tanrattanakorn_CV.html');
  const cvPdf = path.join(distDir, 'CV', 'Boonyakorn_Tanrattanakorn_CV.pdf');
  if (!fs.existsSync(cvHtml) || fs.statSync(cvHtml).size === 0) {
    errors.push('Missing or empty CV HTML in dist/CV/Boonyakorn_Tanrattanakorn_CV.html');
  }
  if (!fs.existsSync(cvPdf) || fs.statSync(cvPdf).size === 0) {
    errors.push('Missing or empty CV PDF in dist/CV/Boonyakorn_Tanrattanakorn_CV.pdf');
  }

  // 4. Check public assets
  const favicon = path.join(distDir, 'favicon.svg');
  if (!fs.existsSync(favicon) || fs.statSync(favicon).size === 0) {
    errors.push('Missing or empty dist/favicon.svg');
  }
  const avatar = path.join(distDir, 'assets', 'avatar.jpg');
  if (!fs.existsSync(avatar) || fs.statSync(avatar).size === 0) {
    errors.push('Missing or empty dist/assets/avatar.jpg');
  }
  const meshopt = path.join(distDir, 'assets', 'vendor', 'meshopt_decoder.js');
  if (!fs.existsSync(meshopt) || fs.statSync(meshopt).size === 0) {
    errors.push('Missing or empty dist/assets/vendor/meshopt_decoder.js');
  }

  // 5. Ensure no temporary or source files leaked into dist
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
    const { ALL_PROJECTS } = await vite.ssrLoadModule('/site/src/content/index.js');
    const result = verifyDistArtifacts({ projects: ALL_PROJECTS });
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
