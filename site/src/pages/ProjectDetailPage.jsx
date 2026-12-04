import ProjectLayout from '../components/ProjectLayout.jsx';
import { withBase } from '../utils/paths.js';
import { PROJECT_BODIES, createProjectMedia, getProjectMedia } from '../content/index.js';

export { PROJECT_BODIES };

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

  let resolvedThumbnail = thumbnailUrl || '';
  if (!resolvedThumbnail && thumbnail && typeof thumbnail === 'string' && thumbnail.trim() !== '') {
    const trimmed = thumbnail.trim();
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('/')
    ) {
      resolvedThumbnail = trimmed;
    } else {
      resolvedThumbnail = getProjectMedia(slug, trimmed) || withBase(`projects/${slug}/${trimmed}`, base);
    }
  }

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
