import { useRef } from 'react'

// Controlled inputs. The STATE lives in the parent (Menu) - "lifting state up".
export default function FilterBar({ search, onSearch, category, onCategory, categories, sort, onSort, eggless, onEggless }) {
  const searchRef = useRef(null)

  const clearSearch = () => {
    onSearch('')
    searchRef.current?.focus() // useRef: put the cursor back in the box
  }

  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
      <div className="field grow">
        <label htmlFor="search">Search</label>
        <div className="search-wrap">
          <input
            id="search"
            ref={searchRef}
            type="search"
            placeholder="Try 'chocolate' or 'brownie'"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
          {search && (
            <button type="button" className="clear" onClick={clearSearch} aria-label="Clear search">✕</button>
          )}
        </div>
      </div>

      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" value={category} onChange={(e) => onCategory(e.target.value)}>
          <option value="All">All</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="field">
        <label htmlFor="sort">Sort by</label>
        <select id="sort" value={sort} onChange={(e) => onSort(e.target.value)}>
          <option value="default">Featured</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>

      <label className="check">
        <input type="checkbox" checked={eggless} onChange={(e) => onEggless(e.target.checked)} />
        Eggless only
      </label>
    </form>
  )
}
