function TagFilterBar({ tags, selectedTag, onSelectTag }) {
  const tagList = Array.isArray(tags) ? tags : []

  return (
    <div className="tag-filter-bar" role="toolbar" aria-label="Filter by halal or allergen tag">
      <button
        type="button"
        className={selectedTag === 'All' ? 'btn btn-active' : 'btn btn-secondary'}
        aria-pressed={selectedTag === 'All'}
        onClick={() => onSelectTag('All')}
      >
        All
      </button>

      {tagList.map((tag) => (
        <button
          key={tag}
          type="button"
          className={selectedTag === tag ? 'btn btn-active' : 'btn btn-secondary'}
          aria-pressed={selectedTag === tag}
          onClick={() => onSelectTag(tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  )
}

export default TagFilterBar
