import AppLayout from '../components/AppLayout.jsx';
import CollectionGrid from '../features/collections/CollectionGrid.jsx';
import { withBase } from '../utils/paths.js';

export default function CollectionPage({
  currentNav = 'projects',
  title = 'Portfolio',
  lead = '',
  noun = 'projects',
  items = [],
  isExternal = false,
  mediaBase = 'projects/',
  base = '/',
  error = null,
}) {
  const cardHref = isExternal
    ? (_id, item) => item.url || '#'
    : (id) => withBase(`projects/${id}/index.html`, base);

  return (
    <AppLayout currentNav={currentNav} base={base}>
      <section>
        <h1 className="page-title">{title}</h1>
        <p className="lead">{lead}</p>
      </section>

      <CollectionGrid
        items={items}
        noun={noun}
        isExternal={isExternal}
        cardHref={cardHref}
        mediaBase={mediaBase}
        base={base}
        error={error}
      />
    </AppLayout>
  );
}
