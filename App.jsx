import React, { useEffect, useMemo, useRef, useState } from 'react'

const OPEN_LIBRARY = 'https://openlibrary.org/search.json'
const COVER_URL = (id, size='M') => id ? `https://covers.openlibrary.org/b/id/${id}-${size}.jpg` : null

function useLocalStorage(key, initialValue){
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initialValue
    } catch {
      return initialValue
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value])
  return [value, setValue]
}

export default function App(){
  const [query, setQuery] = useState({ title: '', author: '', subject: '' })
  const [yearMin, setYearMin] = useState('')
  const [yearMax, setYearMax] = useState('')
  const [sortBy, setSortBy] = useState('relevance') // 'title' | 'yearAsc' | 'yearDesc'
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1) // server page from Open Library
  const [numFound, setNumFound] = useState(0)
  const [view, setView] = useState('search') // 'search' | 'favorites'
  const [favorites, setFavorites] = useLocalStorage('bf_favorites', [])

  const abortRef = useRef(null)

  const canSearch = query.title.trim() || query.author.trim() || query.subject.trim()

  function resetAndSearch(){
    setResults([])
    setPage(1)
    fetchPage(1, true)
  }

  async function fetchPage(nextPage, replace=false){
    if(!canSearch) return
    setLoading(true)
    setError('')
    if(abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const params = new URLSearchParams()
    if(query.title.trim()) params.set('title', query.title.trim())
    if(query.author.trim()) params.set('author', query.author.trim())
    if(query.subject.trim()) params.set('subject', query.subject.trim())
    params.set('page', String(nextPage))

    try {
      const res = await fetch(`${OPEN_LIBRARY}?${params.toString()}`, { signal: controller.signal })
      if(!res.ok) throw new Error(`Request failed: ${res.status}`)
      const data = await res.json()
      setNumFound(data.numFound || 0)
      const docs = (data.docs || []).map(d => ({
        key: d.key,
        title: d.title,
        author_name: d.author_name || [],
        first_publish_year: d.first_publish_year || null,
        edition_count: d.edition_count || 0,
        cover_i: d.cover_i || null
      }))
      setResults(prev => replace ? docs : [...prev, ...docs])
      setPage(nextPage)
    } catch (e){
      if(e.name !== 'AbortError') {
        setError(e.message || 'Something went wrong.')
      }
    } finally {
      setLoading(false)
    }
  }

  const filteredSorted = useMemo(() => {
    let list = [...results]
    const min = yearMin ? parseInt(yearMin) : null
    const max = yearMax ? parseInt(yearMax) : null
    if(min !== null || max !== null){
      list = list.filter(b => {
        const y = b.first_publish_year
        if(y == null) return false
        if(min !== null && y < min) return false
        if(max !== null && y > max) return false
        return true
      })
    }
    switch (sortBy){
      case 'title':
        list.sort((a,b) => (a.title||'').localeCompare(b.title||'')); break
      case 'yearAsc':
        list.sort((a,b) => (a.first_publish_year||Infinity) - (b.first_publish_year||Infinity)); break
      case 'yearDesc':
        list.sort((a,b) => (b.first_publish_year||-Infinity) - (a.first_publish_year||-Infinity)); break
      default: /* relevance from API order */ break
    }
    return list
  }, [results, yearMin, yearMax, sortBy])

  const fetchedCount = results.length
  const remaining = Math.max(0, numFound - fetchedCount)

  function toggleFavorite(book){
    const exists = favorites.find(f => f.key === book.key)
    if(exists){
      setFavorites(favorites.filter(f => f.key !== book.key))
    } else {
      setFavorites([{ ...book }, ...favorites])
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">📚 Book Finder</div>
        <nav className="tabs" role="tablist">
          <button
            className={view === 'search' ? 'tab active' : 'tab'}
            onClick={() => setView('search')}
            role="tab"
            aria-selected={view === 'search'}
          >Search</button>
          <button
            className={view === 'favorites' ? 'tab active' : 'tab'}
            onClick={() => setView('favorites')}
            role="tab"
            aria-selected={view === 'favorites'}
          >Favorites ({favorites.length})</button>
        </nav>
      </header>

      {view === 'search' && (
        <section className="panel">
          <form className="searchbar" onSubmit={(e)=>{e.preventDefault(); resetAndSearch()}}>
            <div className="row">
              <label>
                <span>Title</span>
                <input
                  placeholder="e.g., Atomic Habits"
                  value={query.title}
                  onChange={e => setQuery(q => ({...q, title: e.target.value}))}
                />
              </label>
              <label>
                <span>Author</span>
                <input
                  placeholder="e.g., Agatha Christie"
                  value={query.author}
                  onChange={e => setQuery(q => ({...q, author: e.target.value}))}
                />
              </label>
              <label>
                <span>Subject</span>
                <input
                  placeholder="e.g., Mystery, Science, ..." 
                  value={query.subject}
                  onChange={e => setQuery(q => ({...q, subject: e.target.value}))}
                />
              </label>
            </div>

            <div className="row">
              <label>
                <span>Year min</span>
                <input type="number" inputMode="numeric" placeholder="e.g., 1990" value={yearMin} onChange={e=>setYearMin(e.target.value)} />
              </label>
              <label>
                <span>Year max</span>
                <input type="number" inputMode="numeric" placeholder="e.g., 2024" value={yearMax} onChange={e=>setYearMax(e.target.value)} />
              </label>
              <label>
                <span>Sort</span>
                <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                  <option value="relevance">Relevance</option>
                  <option value="title">Title (A→Z)</option>
                  <option value="yearAsc">Year (old→new)</option>
                  <option value="yearDesc">Year (new→old)</option>
                </select>
              </label>
            </div>

            <div className="row actions">
              <button type="submit" disabled={!canSearch || loading} className="primary">
                {loading ? 'Searching…' : 'Search'}
              </button>
              <button type="button" onClick={()=>{
                setQuery({ title:'', author:'', subject:'' })
                setYearMin(''); setYearMax(''); setSortBy('relevance')
                setResults([]); setPage(1); setNumFound(0); setError('')
              }} disabled={loading}>
                Reset
              </button>
            </div>
          </form>

          <div className="meta">
            {error && <div className="error" role="alert">⚠️ {error}</div>}
            {!error && canSearch && !loading && fetchedCount > 0 && (
              <div className="hint">{numFound.toLocaleString()} results • showing {fetchedCount} so far</div>
            )}
          </div>

          <div className="grid">
            {filteredSorted.map(book => (
              <BookCard key={book.key} book={book} onToggleFav={toggleFavorite} isFav={!!favorites.find(f=>f.key===book.key)} />
            ))}
          </div>

          <div className="loadmore">
            {canSearch && remaining > 0 && (
              <button onClick={()=>fetchPage(page+1)} disabled={loading} className="secondary">
                {loading ? 'Loading…' : `Load more (${remaining.toLocaleString()} left)`}
              </button>
            )}
            {canSearch && !loading && fetchedCount === 0 && !error && (
              <div className="empty">No results yet. Try a different query.</div>
            )}
          </div>
        </section>
      )}

      {view === 'favorites' && (
        <section className="panel">
          {favorites.length === 0 ? (
            <div className="empty">No favorites yet. Add some from Search!</div>
          ) : (
            <div className="grid">
              {favorites.map(book => (
                <BookCard key={book.key} book={book} onToggleFav={toggleFavorite} isFav={true} />
              ))}
            </div>
          )}
        </section>
      )}

      <footer className="footer">
        <span>Data: Open Library</span>
        <a href="https://openlibrary.org/developers/api" target="_blank" rel="noreferrer">API Docs</a>
        <a href="https://covers.openlibrary.org/" target="_blank" rel="noreferrer">Covers API</a>
      </footer>
    </div>
  )
}

function BookCard({ book, onToggleFav, isFav }){
  const img = COVER_URL(book.cover_i, 'M')
  return (
    <article className="card">
      <div className="cover">
        {img ? <img src={img} alt={`Cover of ${book.title}`} loading="lazy" /> : <div className="placeholder" aria-label="No cover">No cover</div>}
      </div>
      <div className="info">
        <h3 className="title">{book.title || 'Untitled'}</h3>
        <p className="authors">
          {(book.author_name && book.author_name.length > 0) ? book.author_name.join(', ') : 'Unknown author'}
        </p>
        <p className="meta">
          {book.first_publish_year ? `First published: ${book.first_publish_year}` : 'Year: —'} • Editions: {book.edition_count}
        </p>
      </div>
      <div className="actions">
        <button onClick={()=>onToggleFav(book)} className={isFav ? 'danger' : 'secondary'}>
          {isFav ? 'Remove Favorite' : 'Add to Favorites'}
        </button>
        <a className="link" href={`https://openlibrary.org${book.key}`} target="_blank" rel="noreferrer">
          Open on Open Library
        </a>
      </div>
    </article>
  )
}
