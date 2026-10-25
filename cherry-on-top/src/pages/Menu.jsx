import { useState, useMemo, useCallback } from 'react'
import useFetch from '../hooks/useFetch.js'
import useDebounce from '../hooks/useDebounce.js'
import useLocalStorage from '../hooks/useLocalStorage.js'
import FilterBar from '../components/FilterBar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Loader, ErrorBox } from '../components/StatusMessage.jsx'

const minPrice = (p) => Math.min(...p.sizes.map((s) => s.price))

export default function Menu() {
  const { data: products, loading, error, retry } = useFetch('/products')

  // State lives here and is passed DOWN to FilterBar (lifting state up)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [eggless, setEggless] = useState(false)
  const [sort, setSort] = useLocalStorage('cot_sort', 'default') // remembers choice
  const debouncedSearch = useDebounce(search, 300)

  const categories = useMemo(
    () => [...new Set((products ?? []).map((p) => p.category))],
    [products],
  )

  // useMemo: only re-filter when something it depends on changes
  const visible = useMemo(() => {
    let list = products ?? []
    // split into words: "chocolate cake" matches any item that contains BOTH words
    const words = debouncedSearch.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length) {
      list = list.filter((p) => {
        const text = [p.name, p.category, p.description, ...p.flavours, p.eggless ? 'eggless' : ''].join(' ').toLowerCase()
        return words.every((w) => text.includes(w))
      })
    }
    if (category !== 'All') list = list.filter((p) => p.category === category)
    if (eggless) list = list.filter((p) => p.eggless)

    const sorted = [...list]
    if (sort === 'price-low') sorted.sort((a, b) => minPrice(a) - minPrice(b))
    if (sort === 'price-high') sorted.sort((a, b) => minPrice(b) - minPrice(a))
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [products, debouncedSearch, category, eggless, sort])

  const handleSearch = useCallback((value) => setSearch(value), [])

  return (
    <section className="section container">
      <h1 className="section-title">Our Menu</h1>

      <FilterBar
        search={search} onSearch={handleSearch}
        category={category} onCategory={setCategory} categories={categories}
        sort={sort} onSort={setSort}
        eggless={eggless} onEggless={setEggless}
      />

      {loading && <Loader text="Loading our menu..." />}
      {error && <ErrorBox message={error} onRetry={retry} />}

      {products && (
        <>
          <p className="muted" aria-live="polite">{visible.length} item{visible.length !== 1 && 's'} found</p>
          {visible.length ? (
            <div className="grid">
              {visible.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <p className="status">No items match your search. Try a different word.</p>
          )}
        </>
      )}
    </section>
  )
}
