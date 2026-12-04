import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { validateAllContent } = await vite.ssrLoadModule('/site/src/content/validate.js');
  const result = validateAllContent();
  if (!result.valid) {
    console.error('Content validation failed with the following errors:');
    for (const err of result.errors) {
      console.error(` - ${err}`);
    }
    process.exitCode = 1;
  } else {
    console.log(
      `Content validation passed successfully! (${result.counts.projects} projects, ${result.counts.websites} websites verified).`
    );
  }
} finally {
  await vite.close();
}
