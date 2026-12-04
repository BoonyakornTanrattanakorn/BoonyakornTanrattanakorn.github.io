import { useState } from 'react';
import { withBase } from '../utils/paths.js';
import { THUMBNAIL_PLACEHOLDER, resolveThumbnailUrl } from '../utils/media.js';
import MetaLine from './MetaLine.jsx';
import TagList from './TagList.jsx';

export default function ProjectLayout({
  title,
  date,
  organization,
  role,
  tags = [],
  thumbnail,
  summary,
  base = '/',
  children,
}) {
  const [imgError, setImgError] = useState(false);

  const resolvedThumb = !imgError
    ? resolveThumbnailUrl({ thumbnail, base })
    : '';
  const thumbSrc = resolvedThumb || THUMBNAIL_PLACEHOLDER;

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <main id="main-content" className="wrap" tabIndex="-1">
        <a className="back" href={withBase('projects.html', base)}>
          ← Back to Portfolio
        </a>
        <h1 id="project-title">{title}</h1>
        <MetaLine
          id="project-meta"
          className="meta"
          date={date}
          organization={organization}
          role={role}
          rolePrefix="Role: "
        />
        <TagList id="project-tags" tags={tags} />

        <figure className="inbody-figure">
          <img
            id="project-thumb"
            className="inbody-img thumbnail"
            src={thumbSrc}
            alt={summary || title || 'Project thumbnail'}
            loading="lazy"
            onError={() => setImgError(true)}
          />
          {summary && <figcaption id="project-thumb-caption">{summary}</figcaption>}
        </figure>

        <div className="body">{children}</div>
      </main>
    </>
  );
}
