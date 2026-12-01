import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Library({ showAll = false }) {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const navigate = useNavigate();

  useEffect(() => {
    api.publicBooks()
      .then(setBooks)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const matches = books.filter(book =>
    `${book.title} ${book.author || ''} ${book.category || ''}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );
  const filtered = showAll
    ? [...matches].sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }))
    : matches;
  const pageCount = Math.ceil(filtered.length / pageSize);
  const pageBooks = showAll ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered.slice(0, 5);

  useEffect(() => { setPage(1); }, [query]);

  function openLocalPdf(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Choose a PDF file to read temporarily.');
      return;
    }
    setError('');
    navigate('/read-temporary', { state: { file } });
  }

  return (
    <div className="page-container">
      {!showAll && <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow light">ARAI DIGITAL PUBLISHING</p>
          <h1>Knowledge, ready<br /><em>to turn a page.</em></h1>
          <p>Explore technical publications in a clean, immersive reader built for focused discovery.</p>
          <div className="hero-actions">
            <Link className="hero-cta" to="/books">
              Explore publications <span aria-hidden="true">→</span>
            </Link>
            <label className="hero-local-upload">
              Read a local PDF <span aria-hidden="true">＋</span>
              <input type="file" accept="application/pdf,.pdf" onChange={openLocalPdf} />
            </label>
            <span className="hero-stat">
              <b>{books.length}</b>
              <span>published titles</span>
            </span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-book">
            <div className="book-spine"></div>
            <div className="book-face">
              <span>ARAI</span>
              <b>KNOWLEDGE<br />COLLECTION</b>
              <small>Digital Publications</small>
            </div>
          </div>
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
        </div>
      </section>}

      <section className={`collection-section${showAll ? ' all-books-page' : ''}`} id="collection">
        {showAll && <div className="all-books-heading">
          <div>
            {/* <p className="eyebrow">ARAI DIGITAL LIBRARY</p> */}
            <h1>ARAI DIGITAL LIBRARY</h1>
            <p className="muted">Browse and search every published book in the collection.</p>
          </div>
          <Link to="/" className="secondary small-button">Back to home</Link>
        </div>}
        <div className={`section-heading${showAll ? ' all-books-toolbar' : ''}`}>
          {!showAll && <div>
            <p className="eyebrow">THE ARAI LIBRARY</p>
            <h2>Latest Digital Books</h2>
            <p className="muted">Browse the collection or search by title, author, or category.</p>
          </div>}
          <div className="search-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              className="search"
              aria-label="Search publications"
              placeholder="Search publications"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
          </div>
        </div>
        {showAll && <p className="all-books-count">{filtered.length} {filtered.length === 1 ? 'publication' : 'publications'}{query ? ' found' : ' in the library'}</p>}

        {loading && (
          <div className="collection-loading" role="status">
            <span className="spinner-light"></span>
            <span>Loading the collection</span>
          </div>
        )}
        {error && <div className="alert error">{error}. Check that the Spring Boot API is running.</div>}
        {!loading && !error && filtered.length === 0 && (
          <div className="empty-state">
            <span>✦</span>
            <h3>{books.length ? 'No matching publications' : 'The library is ready for its first book'}</h3>
            <p className="muted">{books.length ? 'Try another search term.' : 'An administrator can upload and publish PDFs from the dashboard.'}</p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className={showAll ? 'book-list' : 'book-grid'}>
            {pageBooks.map((book, index) => (
              showAll ? (
              <article className="book-list-row" key={book.id}>
                <Link to={`/read/${book.id}`} className={`book-list-thumb cover-${index % 5}`} aria-label={`Read ${book.title}`}>
                  {book.thumbnailUrl
                    ? <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}${book.thumbnailUrl}`} alt="" />
                    : <span>{book.title}</span>}
                </Link>
                <div className="book-list-details">
                  <span className="category-tag">{book.category || 'Publication'}</span>
                  <h3>{book.title}</h3>
                  <p>{book.author || 'Author not specified'}</p>
                  {book.description && <p className="book-list-description">{book.description}</p>}
                </div>
                <Link className="round-arrow" to={`/read/${book.id}`} aria-label={`Open ${book.title}`}>→</Link>
              </article>
              ) : (
              <article className="book-card" key={book.id}>
                <Link to={`/read/${book.id}`} className={`cover cover-${index % 5}${book.thumbnailUrl ? ' has-thumbnail' : ''}`} aria-label={`Read ${book.title}`}>
                  {book.thumbnailUrl && <img className="book-thumbnail" src={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}${book.thumbnailUrl}`} alt="" />}
                  <span className="cover-kicker">ARAI · DIGITAL LIBRARY</span>
                  <span className="cover-title">{book.title}</span>
                  <span className="cover-author">{book.author || 'ARAI Publication'}</span>
                  <span className="cover-bottom">OPEN PUBLICATION <span aria-hidden="true">↗</span></span>
                </Link>
                <div className="book-info">
                  <div>
                    <span className="category-tag">{book.category || 'Publication'}</span>
                    <h3>{book.title}</h3>
                    <p>{book.author || 'Author not specified'}</p>
                  </div>
                  <Link className="round-arrow" to={`/read/${book.id}`} aria-label={`Open ${book.title}`}>
                    ↗
                  </Link>
                </div>
              </article>
              )
            ))}
          </div>
        )}
        {!loading && !error && showAll && pageCount > 1 && (
          <nav className="library-pagination" aria-label="Library pages">
            <button type="button" className="secondary small-button" onClick={() => setPage(current => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>
            <span>Page {page} of {pageCount} <span className="muted">· {filtered.length} publications</span></span>
            <button type="button" className="secondary small-button" onClick={() => setPage(current => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next</button>
          </nav>
        )}
        {!loading && !error && !showAll && filtered.length > 5 && (
          <div className="library-explore-more"><Link className="primary" to="/books">Explore all {filtered.length} matching publications</Link></div>
        )}
      </section>
    </div>
  );
}
