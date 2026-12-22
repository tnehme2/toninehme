export function CategoryFilter({ categories, value, onChange }: {
  categories: readonly string[];
  value: string | null;
  onChange: (category: string | null) => void;
}) {
  return (
    <div className="filter">
      <label htmlFor="category">Category</label>
      <div className="filter-controls">
        <select id="category" value={value ?? ""} onChange={event => onChange(event.target.value || null)}>
          <option value="">All categories</option>
          {categories.map(category => <option key={category} value={category}>{category}</option>)}
        </select>
        <button type="button" className="secondary-button" disabled={value === null}
          onClick={() => onChange(null)}>Clear filter</button>
      </div>
    </div>
  );
}
