export default function TagList({ tags = [], id, className = 'tags' }) {
  if (!Array.isArray(tags) || tags.length === 0) return null;

  return (
    <div id={id} className={className}>
      {tags.map((tag) => (
        <span key={tag} className="tag">
          {tag}
        </span>
      ))}
    </div>
  );
}
