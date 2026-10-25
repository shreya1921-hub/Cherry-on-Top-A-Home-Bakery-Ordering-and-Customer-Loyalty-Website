import { useState, useMemo } from 'react'
import useFetch from '../hooks/useFetch.js'
import useDebounce from '../hooks/useDebounce.js'
import Modal from '../components/Modal.jsx'
import { Loader, ErrorBox } from '../components/StatusMessage.jsx'

// Third-party API: TheMealDB (free, no key) - dessert ideas
const BASE = 'https://www.themealdb.com/api/json/v1/1'
const PER_PAGE = 8

function RecipeDetails({ id }) {
  const { data, loading, error, retry } = useFetch(`${BASE}/lookup.php?i=${id}`)
  if (loading) return <Loader />
  if (error) return <ErrorBox message={error} onRetry={retry} />
  const meal = data?.meals?.[0]
  if (!meal) return <p>No details found.</p>
  const ingredients = Array.from({ length: 20 }, (_, i) => [meal[`strIngredient${i + 1}`], meal[`strMeasure${i + 1}`]])
    .filter(([name]) => name && name.trim())
  return (
    <div>
      <img className="full-photo" src={meal.strMealThumb} alt={meal.strMeal} />
      <h3>Ingredients</h3>
      <ul className="plain">{ingredients.map(([n, m]) => <li key={n}>{m} {n}</li>)}</ul>
      <h3>Method</h3>
      <p className="small">{meal.strInstructions.slice(0, 700)}{meal.strInstructions.length > 700 && '...'}</p>
      {meal.strYoutube && <a href={meal.strYoutube} target="_blank" rel="noreferrer">Watch on YouTube</a>}
    </div>
  )
}

export default function Inspiration() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const query = useDebounce(search.trim(), 400)

  const path = query ? `${BASE}/search.php?s=${encodeURIComponent(query)}` : `${BASE}/filter.php?c=Dessert`
  const { data, loading, error, retry } = useFetch(path)

  const meals = useMemo(() => {
    const list = data?.meals ?? []
    // search results can include non-desserts, so keep only desserts
    return query ? list.filter((m) => m.strCategory === 'Dessert') : list
  }, [data, query])
  const pages = Math.max(1, Math.ceil(meals.length / PER_PAGE))
  const shown = meals.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <section className="section container">
      <h1 className="section-title">Dessert Inspiration</h1>
      <div className="field narrow-field">
        <label htmlFor="recipe-search">Search dessert ideas</label>
        <input id="recipe-search" type="search" placeholder="e.g. cake, pie, brownie" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
      </div>

      {loading && <Loader text="Finding desserts..." />}
      {error && <ErrorBox message={error} onRetry={retry} />}
      {!loading && !error && meals.length === 0 && <p className="status">No desserts found. Try another word.</p>}
      <div className="grid">
        {shown.map((m) => (
          <article key={m.idMeal} className="card product-card">
            <button className="thumb thumb-btn" onClick={() => setSelected(m)} aria-label={`View ${m.strMeal}`}>
              <img src={m.strMealThumb} alt={m.strMeal} loading="lazy" />
            </button>
            <div className="card-body"><h3>{m.strMeal}</h3></div>
          </article>
        ))}
      </div>

      {pages > 1 && (
        <div className="pager">
          <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>← Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>Next →</button>
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.strMeal ?? ''} wide>
        {selected && <RecipeDetails id={selected.idMeal} />}
      </Modal>
    </section>
  )
}
