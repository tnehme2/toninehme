import { ALL_CATEGORIES, formatCategory } from "../lib/products";

interface CategoryFilterProps {
  categories: readonly string[];
  value: string;
  onChange: (category: string) => void;
}

export default function CategoryFilter({ categories, value, onChange }: CategoryFilterProps) {
  return (
    <div className="filter-controls">
      <label className="sr-only" htmlFor="category">Product category</label>
      <select id="category" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value={ALL_CATEGORIES}>All categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>{formatCategory(category)}</option>
        ))}
      </select>
      {value !== ALL_CATEGORIES && (
        <button className="clear-button" type="button" onClick={() => onChange(ALL_CATEGORIES)}>
          Clear filter
        </button>
      )}
    </div>
  );
}
