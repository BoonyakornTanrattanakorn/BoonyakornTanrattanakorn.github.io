import { useState, useEffect } from 'react';
import { ThemeProvider } from './theme/ThemeContext.jsx';
import { PAGE_COMPONENTS, resolveRouteFromPath, getPageTitle } from './routes.js';

export default function App({ componentKey: initialKey = 'home', props: initialProps = {}, base = '/' }) {
  const [currentRoute, setCurrentRoute] = useState({
    componentKey: initialKey,
    props: initialProps,
  });

  useEffect(() => {
    function handleLocationChange() {
      const resolved = resolveRouteFromPath(window.location.pathname, base);
      setCurrentRoute({
        componentKey: resolved.componentKey,
        props: resolved.props,
      });
      document.title = getPageTitle(resolved.componentKey, resolved.props);
      window.scrollTo(0, 0);
    }

    function handleLinkClick(e) {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (
        !href ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download') ||
        anchor.getAttribute('rel')?.includes('external') ||
        href.startsWith('#') ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.defaultPrevented
      ) {
        return;
      }

      let targetUrl;
      try {
        targetUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (targetUrl.origin !== window.location.origin) {
        return;
      }

      const resolved = resolveRouteFromPath(targetUrl.pathname, base);
      if (resolved.componentKey === '404') {
        return;
      }

      e.preventDefault();
      const nextUrl = targetUrl.pathname + targetUrl.search + targetUrl.hash;
      if (window.location.pathname + window.location.search + window.location.hash !== nextUrl) {
        window.history.pushState(null, '', nextUrl);
        handleLocationChange();
      }
    }

    window.addEventListener('popstate', handleLocationChange);
    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      document.removeEventListener('click', handleLinkClick);
    };
  }, [base]);

  const Component = PAGE_COMPONENTS[currentRoute.componentKey] || PAGE_COMPONENTS['404'];
  return (
    <ThemeProvider>
      <div className="portfolio-app" data-component={currentRoute.componentKey}>
        <Component {...currentRoute.props} base={base} />
      </div>
    </ThemeProvider>
  );
}
