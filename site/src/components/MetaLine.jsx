export default function MetaLine({
  date,
  organization,
  role,
  rolePrefix = '',
  className = 'meta',
  id,
}) {
  const parts = [];
  if (date) parts.push(date);
  if (organization) parts.push(organization);
  if (role) parts.push(`${rolePrefix}${role}`);

  if (parts.length === 0) return null;

  return (
    <div id={id} className={className}>
      {parts.join(' \u00a0·\u00a0 ')}
    </div>
  );
}
