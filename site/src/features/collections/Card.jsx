import { useState } from 'react';
import { resolveThumbnailUrl } from '../../utils/media.js';
import MetaLine from '../../components/MetaLine.jsx';
import TagList from '../../components/TagList.jsx';

export default function Card({
  item,
  href,
  isExternal = false,
  base = '/',
  mediaBase = '',
}) {
  const [imageError, setImageError] = useState(false);

  const itemId = item.id || item.slug;
  const title = item.title || itemId;
  const status = item.status ? String(item.status).toLowerCase() : null;
  const isArchived = status === 'archived';

  const thumbnailSrc = !imageError
    ? resolveThumbnailUrl({
        thumbnail: item.thumbnail,
        thumbnailUrl: item.thumbnailUrl,
        itemId,
        mediaBase,
        base,
      })
    : '';

  return (
    <a
      className={`card${isArchived ? ' is-archived' : ''}`}
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      aria-label={title}
    >
      {thumbnailSrc ? (
        <img
          className="card-thumb"
          src={thumbnailSrc}
          alt={`${title} thumbnail`}
          width="300"
          height="140"
          loading="lazy"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="card-thumb-placeholder">No image</div>
      )}

      <div className="card-body">
        <h3>
          {title}
          {isExternal && (
            <span className="ext-mark" aria-hidden="true">
              ↗
            </span>
          )}
          {status && (
            <span className={`status-pill status-${status}`}>
              {item.status}
            </span>
          )}
        </h3>

        <MetaLine
          className="card-meta"
          date={item.date}
          organization={item.organization}
          role={item.role}
        />

        <p>{item.summary || ''}</p>

        <TagList tags={item.tags} />
      </div>
    </a>
  );
}
