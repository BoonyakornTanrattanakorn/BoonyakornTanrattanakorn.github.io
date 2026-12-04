import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { ALL_PROJECTS, ALL_WEBSITES, ALL_SKILLS } from './content/index.js';
import { validateAllContent } from './content/validate.js';
import { getMainPages, getProjectPages } from './pages.js';

export function renderPage({ componentKey, props, base }) {
  const html = renderToString(
    <App componentKey={componentKey} props={props} base={base} />
  );
  return { html };
}

export function getPrerenderManifest() {
  const mainPages = getMainPages({
    skills: ALL_SKILLS,
    projectCount: ALL_PROJECTS.length,
    projects: ALL_PROJECTS,
    websites: ALL_WEBSITES,
  });
  const projectPages = getProjectPages(ALL_PROJECTS);
  return {
    allPages: [...mainPages, ...projectPages],
    projects: ALL_PROJECTS,
    websites: ALL_WEBSITES,
    skills: ALL_SKILLS,
  };
}

export { validateAllContent };
