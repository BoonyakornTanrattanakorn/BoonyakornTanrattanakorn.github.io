import ProjectLayout from '../components/ProjectLayout.jsx';
import { resolveThumbnailUrl } from '../utils/media.js';
import { PROJECT_BODIES, createProjectMedia, getProjectMedia } from '../content/index.js';

export default function ProjectDetailPage({
  slug,
  title,
  summary,
  date,
  organization,
  role,
  tags = [],
  thumbnail,
  thumbnailUrl,
  base = '/',
}) {
  const BodyComponent = PROJECT_BODIES[slug];
  const media = createProjectMedia(slug);

  const resolvedThumbnail = resolveThumbnailUrl({
    thumbnail,
    thumbnailUrl,
    itemId: slug,
    mediaBase: 'projects/',
    base,
    lookupMedia: (file) => getProjectMedia(slug, file),
  });

  return (
    <ProjectLayout
      title={title || slug}
      summary={summary}
      date={date}
      organization={organization}
      role={role}
      tags={tags}
      thumbnail={resolvedThumbnail}
      base={base}
    >
      {BodyComponent ? (
        <BodyComponent base={base} slug={slug} media={media} />
      ) : (
        <p>Project details for {slug}.</p>
      )}
    </ProjectLayout>
  );
}
