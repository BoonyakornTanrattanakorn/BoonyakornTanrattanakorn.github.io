import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { SITE_ORIGIN, normalizeBasePath, withBase } from '../site/src/utils/paths.js';
import { escapeHtml, escapeJsonForScript } from '../site/src/utils/html.js';
import { PROFILE } from '../site/content/profile.js';
import { buildPersonJsonLd, buildRobots, buildSitemap, pageUrl } from '../site/src/utils/seo.js';

function parseArgs() {
  const args = process.argv.slice(2);
  let base = process.env.BASE_PATH || '/';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--base' && args[i + 1]) {
      base = args[i + 1];
      i++;
    }
  }
  return { base: normalizeBasePath(base) };
}

async function runBuild() {
  const { base } = parseArgs();
  console.log(`Building portfolio with base path: "${base}"...`);

  const root = process.cwd();
  const distDir = path.join(root, 'dist');
  const ssrDir = path.join(root, 'dist-ssr');

  // 1. Build SSR bundle with Vite first so build & validation share the same loaded content
  console.log('1. Building SSR bundle...');
  await build({
    base,
    build: {
      ssr: 'site/src/entry-server.jsx',
      outDir: ssrDir,
      emptyOutDir: true,
    },
  });

  // 2. Load SSR bundle and validate canonical content
  const ssrEntryPath = path.join(ssrDir, 'entry-server.js');
  const { renderPage, getPrerenderManifest, validateAllContent } = await import(
    pathToFileURL(ssrEntryPath).href
  );

  console.log('2. Validating canonical content...');
  const validation = validateAllContent();
  if (!validation.valid) {
    console.error('Content validation failed:');
    for (const err of validation.errors) {
      console.error(` - ${err}`);
    }
    fs.rmSync(ssrDir, { recursive: true, force: true });
    process.exit(1);
  }

  // 3. Build client assets with Vite (includes publicDir assets & hashed content media)
  console.log('3. Building client bundle...');
  await build({
    base,
    build: {
      outDir: distDir,
      emptyOutDir: true,
      manifest: true,
    },
  });

  // Extract client scripts and styles from the generated dist/index.html
  const clientHtmlTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const cssMatches = clientHtmlTemplate.match(/<link[^>]*rel="stylesheet"[^>]*>/g) || [];
  const scriptMatches = clientHtmlTemplate.match(/<script[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g) || [];
  const cssTags = cssMatches.join('\n    ');
  const scriptTags = scriptMatches.join('\n    ');

  // 4. Gather pages from the SSR content manifest
  console.log('4. Gathering canonical page manifest...');
  const { allPages } = getPrerenderManifest();

  // 5. Prerender each page
  console.log(`5. Prerendering ${allPages.length} pages...`);
  const ogImageUrl = `${SITE_ORIGIN}${withBase(PROFILE.avatar.src, base)}`;
  for (const page of allPages) {
    const { html } = renderPage({
      componentKey: page.componentKey,
      props: page.props,
      base,
    });

    const pageCanonicalUrl = pageUrl(page.outputPath, base);
    const robotsMeta = page.noindex ? '\n    <meta name="robots" content="noindex" />' : '';
    const jsonLd =
      page.componentKey === 'home' ? `\n    ${buildPersonJsonLd(PROFILE, base)}` : '';
    const finalHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="author" content="${escapeHtml(PROFILE.name)}" />${robotsMeta}
    <link rel="canonical" href="${pageCanonicalUrl}" />
    <link rel="icon" href="${withBase('favicon.svg', base)}" type="image/svg+xml" />

    <!-- Open Graph / social preview -->
    <meta property="og:type" content="${page.componentKey === 'home' || page.componentKey === 'profile' ? 'profile' : 'website'}" />
    <meta property="og:site_name" content="${escapeHtml(PROFILE.name)}" />
    <meta property="og:image:alt" content="${escapeHtml(PROFILE.avatar.alt)}" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:image" content="${ogImageUrl}" />
    <meta property="og:url" content="${pageCanonicalUrl}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${ogImageUrl}" />${jsonLd}

    <!-- Theme before paint -->
    <script>
      (function () {
        try {
          var s = localStorage.getItem('theme');
          var dark = s === 'dark' || (!s && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
          document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
        } catch (e) {}
      })();
    </script>
    <script>
      self.ModelViewerElement = self.ModelViewerElement || {};
      self.ModelViewerElement.meshoptDecoderLocation = '${withBase('assets/vendor/meshopt_decoder.js', base)}';
    </script>
    ${cssTags}
  </head>
  <body>
    <div id="root">${html}</div>
    <script id="__PORTFOLIO_DATA__" type="application/json">${escapeJsonForScript({
      componentKey: page.componentKey,
      props: page.props,
      base,
    })}</script>
    ${scriptTags}
  </body>
</html>
`;

    const destPath = path.join(distDir, page.outputPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, finalHtml, 'utf8');
  }

  // 6. Search-engine files: sitemap.xml, robots.txt, and a real <title> for the RenderCV HTML
  console.log('6. Writing sitemap.xml and robots.txt...');
  fs.writeFileSync(
    path.join(distDir, 'sitemap.xml'),
    buildSitemap(allPages, base, [PROFILE.cv.html, PROFILE.cv.pdf]),
    'utf8'
  );
  fs.writeFileSync(path.join(distDir, 'robots.txt'), buildRobots(base), 'utf8');
  const cvHtmlPath = path.join(distDir, PROFILE.cv.html);
  if (fs.existsSync(cvHtmlPath)) {
    const cvHtml = fs.readFileSync(cvHtmlPath, 'utf8');
    const cvTitle = `<title>${escapeHtml(PROFILE.name)} — CV</title>
    <meta name="description" content="Curriculum vitae of ${escapeHtml(PROFILE.name)}, ${escapeHtml(PROFILE.department)} student at ${escapeHtml(PROFILE.institution)}." />
    <link rel="canonical" href="${pageUrl(PROFILE.cv.html, base)}" />`;
    fs.writeFileSync(cvHtmlPath, cvHtml.replace(/<title>\s*<\/title>/, cvTitle), 'utf8');
  }

  // 7. Clean up SSR bundle directory
  console.log('7. Cleaning up temporary SSR bundle...');
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(`Build complete! Static site generated in dist/ (${allPages.length} pages rendered).`);
}

runBuild().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
