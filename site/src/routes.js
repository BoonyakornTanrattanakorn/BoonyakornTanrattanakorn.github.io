import HomePage from './pages/HomePage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import CollectionPage from './pages/CollectionPage.jsx';
import CvPage from './pages/CvPage.jsx';
import ProjectDetailPage from './pages/ProjectDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import {
  ALL_PROJECTS,
  ALL_WEBSITES,
  ALL_SKILLS,
  PROJECT_METAS,
} from './content/index.js';
import { normalizeBasePath } from './utils/paths.js';

export const MAIN_ROUTES = [
  {
    id: 'home',
    path: '/',
    aliases: ['/index.html'],
    outputPath: 'index.html',
    title: 'Boonyakorn Tanrattanakorn — Computer Engineering Portfolio',
    description:
      'Boonyakorn Tanrattanakorn — Computer Engineering student at Chulalongkorn University. Embedded systems, FPGA, and full-stack projects, plus CV.',
    componentKey: 'home',
    component: HomePage,
    getProps: () => ({ skills: ALL_SKILLS, projectCount: ALL_PROJECTS.length }),
  },
  {
    id: 'profile',
    path: '/profile.html',
    aliases: ['/profile'],
    outputPath: 'profile.html',
    title: 'Profile — Boonyakorn Tanrattanakorn',
    description:
      'Profile of Boonyakorn Tanrattanakorn — embedded firmware (STM32/ESP32), FPGA design, and systems engineering.',
    componentKey: 'profile',
    component: ProfilePage,
    getProps: () => ({}),
  },
  {
    id: 'projects',
    path: '/projects.html',
    aliases: ['/projects'],
    outputPath: 'projects.html',
    title: 'Portfolio — Boonyakorn Tanrattanakorn',
    description:
      'Selected engineering projects by Boonyakorn Tanrattanakorn — embedded systems, FPGA, simulation, and full-stack web.',
    componentKey: 'projects',
    component: CollectionPage,
    getProps: () => ({
      currentNav: 'projects',
      title: 'Portfolio',
      lead: 'Selected projects and highlights. Click a card to read more.',
      noun: 'projects',
      isExternal: false,
      mediaBase: 'projects/',
      items: ALL_PROJECTS,
    }),
  },
  {
    id: 'websites',
    path: '/websites.html',
    aliases: ['/websites'],
    outputPath: 'websites.html',
    title: 'Websites — Boonyakorn Tanrattanakorn',
    description:
      'Websites built by Boonyakorn Tanrattanakorn — live full-stack and front-end web applications.',
    componentKey: 'websites',
    component: CollectionPage,
    getProps: () => ({
      currentNav: 'websites',
      title: 'Websites',
      lead: "Sites I've built. Clicking a card opens the live site in a new tab.",
      noun: 'websites',
      isExternal: true,
      mediaBase: 'websites/',
      items: ALL_WEBSITES,
    }),
  },
  {
    id: 'cv',
    path: '/cv.html',
    aliases: ['/cv'],
    outputPath: 'cv.html',
    title: 'CV — Boonyakorn Tanrattanakorn',
    description:
      'Curriculum vitae of Boonyakorn Tanrattanakorn, Computer Engineering student at Chulalongkorn University.',
    componentKey: 'cv',
    component: CvPage,
    getProps: () => ({}),
  },
  {
    id: '404',
    path: '/404.html',
    aliases: [],
    outputPath: '404.html',
    title: 'Page Not Found — Boonyakorn Tanrattanakorn',
    description: 'The requested page could not be found.',
    noindex: true,
    componentKey: '404',
    component: NotFoundPage,
    getProps: () => ({}),
  },
];

export const PROJECT_DETAIL_ROUTE = {
  componentKey: 'project-detail',
  component: ProjectDetailPage,
  getTitle: (props = {}) =>
    `${props.title || props.slug || 'Project'} — Boonyakorn Tanrattanakorn`,
  getDescription: (props = {}) => props.summary || `${props.title || props.slug} case study`,
  getProps: (project) => {
    const slug = project.slug || project.id;
    return {
      slug,
      title: project.title || slug,
      summary: project.summary || '',
      date: project.date || '',
      organization: project.organization || '',
      role: project.role || '',
      tags: Array.isArray(project.tags) ? project.tags : [],
      thumbnail: project.thumbnailUrl || project.thumbnail || '',
    };
  },
};

export const PAGE_COMPONENTS = Object.fromEntries([
  ...MAIN_ROUTES.map((route) => [route.componentKey, route.component]),
  [PROJECT_DETAIL_ROUTE.componentKey, PROJECT_DETAIL_ROUTE.component],
]);

export function getMainPages() {
  return MAIN_ROUTES.map((route) => ({
    id: route.id,
    path: route.path,
    outputPath: route.outputPath,
    title: route.title,
    description: route.description,
    noindex: Boolean(route.noindex),
    componentKey: route.componentKey,
    component: route.component,
    props: route.getProps(),
  }));
}

export function getProjectPages(projectsList = ALL_PROJECTS) {
  return projectsList.map((project) => {
    const slug = typeof project === 'string' ? project : project.id || project.slug;
    const props = PROJECT_DETAIL_ROUTE.getProps(
      typeof project === 'string' ? { slug } : project
    );
    return {
      id: `project:${slug}`,
      path: `/projects/${slug}/`,
      outputPath: `projects/${slug}/index.html`,
      title: PROJECT_DETAIL_ROUTE.getTitle(props),
      description: PROJECT_DETAIL_ROUTE.getDescription(props),
      componentKey: PROJECT_DETAIL_ROUTE.componentKey,
      component: PROJECT_DETAIL_ROUTE.component,
      props,
    };
  });
}

export function getAllPages(projectsList = ALL_PROJECTS) {
  return [...getMainPages(), ...getProjectPages(projectsList)];
}

export function resolveRouteFromPath(pathname = '/', base = '/') {
  let cleanPath = pathname || '/';

  const normBase = normalizeBasePath(base);
  if (cleanPath.startsWith(normBase)) {
    cleanPath = '/' + cleanPath.slice(normBase.length);
  }

  if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;
  if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
    cleanPath = cleanPath.slice(0, -1);
  }

  for (const route of MAIN_ROUTES) {
    if (cleanPath === route.path || route.aliases.includes(cleanPath)) {
      return {
        componentKey: route.componentKey,
        props: route.getProps(),
      };
    }
  }

  const projectMatch = cleanPath.match(/^\/projects\/([^/]+)(?:\/index\.html)?$/);
  if (projectMatch) {
    const slug = projectMatch[1];
    if (PROJECT_METAS[slug]) {
      return {
        componentKey: PROJECT_DETAIL_ROUTE.componentKey,
        props: PROJECT_DETAIL_ROUTE.getProps(PROJECT_METAS[slug]),
      };
    }
  }

  const notFoundRoute = MAIN_ROUTES.find((r) => r.id === '404');
  return {
    componentKey: notFoundRoute.componentKey,
    props: notFoundRoute.getProps(),
  };
}

export function getPageTitle(componentKey, props = {}) {
  if (componentKey === PROJECT_DETAIL_ROUTE.componentKey) {
    return PROJECT_DETAIL_ROUTE.getTitle(props);
  }
  const route = MAIN_ROUTES.find((r) => r.componentKey === componentKey);
  if (route) return route.title;
  return MAIN_ROUTES.find((r) => r.id === '404').title;
}
