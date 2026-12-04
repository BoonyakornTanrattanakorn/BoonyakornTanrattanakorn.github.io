export default function CollectionControls({
  noun = 'items',
  query = '',
  onQueryChange,
  sortMode = 'newest',
  onSortChange,
  allTags = [],
  selectedTags = [],
  onToggleTag,
  totalResults = 0,
  hasError = false,
}) {
  const selectedSet = new Set(selectedTags);

  return (
    <section className="controls" aria-label={`${noun} filters and sorting`}>
      <input
        id="search"
        type="search"
        placeholder={`Search ${noun} (title, summary, tags)`}
        aria-label={`Search ${noun}`}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      <label htmlFor="sort" className="sort-label">
        Sort:
      </label>
      <select
        id="sort"
        aria-label={`Sort ${noun}`}
        value={sortMode}
        onChange={(e) => onSortChange(e.target.value)}
      >
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="az">Title A–Z</option>
        <option value="za">Title Z–A</option>
      </select>

      {allTags.length > 0 && (
        <div id="tag-filters" className="tag-filters">
          {allTags.map((tag) => {
            const isSelected = selectedSet.has(tag);
            return (
              <button
                key={tag}
                type="button"
                className={`tag-filter${isSelected ? ' active' : ''}`}
                aria-pressed={isSelected}
                data-tag={tag}
                onClick={() => onToggleTag(tag)}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      {/* Screen reader live announcement */}
      <div className="sr-only" aria-live="polite" role="status">
        {hasError
          ? `Error loading ${noun}.`
          : totalResults === 0
          ? `No ${noun} found.`
          : `Showing ${totalResults} ${noun}.`}
      </div>
    </section>
  );
}
