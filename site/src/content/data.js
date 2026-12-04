import {
  ALL_PROJECTS,
  ALL_WEBSITES,
  ALL_SKILLS,
  PROJECT_METAS,
  WEBSITE_METAS,
} from './index.js';

export {
  ALL_PROJECTS,
  ALL_WEBSITES,
  ALL_SKILLS,
  PROJECT_METAS,
  WEBSITE_METAS,
};

export function resolveRouteFromPath(pathname = '/', base = '/') {
  let cleanPath = pathname || '/';

  // Normalize base
  const normBase = base.endsWith('/') ? base : base + '/';
  if (cleanPath.startsWith(normBase)) {
    cleanPath = '/' + cleanPath.slice(normBase.length);
  }

  // Normalize leading slash and strip trailing slash except for root
  if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;
  if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
    cleanPath = cleanPath.slice(0, -1);
  }

  // Check static main routes
  if (cleanPath === '/' || cleanPath === '/index.html') {
    return {
      componentKey: 'home',
      props: { skills: ALL_SKILLS, projectCount: ALL_PROJECTS.length },
    };
  }
  if (cleanPath === '/profile.html' || cleanPath === '/profile') {
    return { componentKey: 'profile', props: {} };
  }
  if (cleanPath === '/projects.html' || cleanPath === '/projects') {
    return { componentKey: 'projects', props: { projects: ALL_PROJECTS } };
  }
  if (cleanPath === '/websites.html' || cleanPath === '/websites') {
    return { componentKey: 'websites', props: { websites: ALL_WEBSITES } };
  }
  if (cleanPath === '/cv.html' || cleanPath === '/cv') {
    return { componentKey: 'cv', props: {} };
  }
  if (cleanPath === '/404.html') {
    return { componentKey: '404', props: {} };
  }

  // Check project detail: /projects/<slug> or /projects/<slug>/index.html
  const projectMatch = cleanPath.match(/^\/projects\/([^/]+)(?:\/index\.html)?$/);
  if (projectMatch) {
    const slug = projectMatch[1];
    if (PROJECT_METAS[slug]) {
      return {
        componentKey: 'project-detail',
        props: { slug, ...PROJECT_METAS[slug] },
      };
    }
  }

  return { componentKey: '404', props: {} };
}

export function getPageTitle(componentKey, props = {}) {
  switch (componentKey) {
    case 'home':
      return 'Boonyakorn Tanrattanakorn — Computer Engineering Portfolio';
    case 'profile':
      return 'Profile — Boonyakorn Tanrattanakorn';
    case 'projects':
      return 'Portfolio — Boonyakorn Tanrattanakorn';
    case 'websites':
      return 'Websites — Boonyakorn Tanrattanakorn';
    case 'cv':
      return 'CV — Boonyakorn Tanrattanakorn';
    case 'project-detail':
      return `${props.title || props.slug || 'Project'} — Project`;
    case '404':
    default:
      return 'Page Not Found — Boonyakorn Tanrattanakorn';
  }
}
