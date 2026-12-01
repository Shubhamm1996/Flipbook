import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const blank = { title: '', author: '', category: '', description: '' };
const maxFileBytes = 100 * 1024 * 1024;

function formatBytes(bytes = 0) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function Admin() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  const formRef = useRef(null);

  async function refresh(showLoading = true) {
    if (showLoading) setLoading(true);
    try {
      setBooks(await api.adminBooks());
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  function change(event) {
    setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  }

  function chooseFile(candidate) {
    if (!candidate) return;
    const isPdf = candidate.type === 'application/pdf' || candidate.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setFile(null);
      setError('Choose a PDF file to upload.');
      return;
    }
    if (candidate.size > maxFileBytes) {
      setFile(null);
      setError('The PDF must be 100 MB or smaller.');
      return;
    }
    setError('');
    setMessage('');
    setFile(candidate);
  }

  async function upload(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!file) {
      setError('Choose a PDF file before uploading.');
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    data.append('pdf', file);
    if (thumbnail) data.append('thumbnail', thumbnail);
    setBusy(true);

    try {
      await api.uploadBook(data);
      setForm(blank);
      setFile(null);
      setThumbnail(null);
      formRef.current?.reset();
      setMessage('Upload complete. Publish the book when it is ready for readers.');
      await refresh(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(book) {
    setActionId(book.id);
    setError('');
    setMessage('');
    try {
      await api.publishBook(book.id, !book.published);
      setMessage(`“${book.title}” ${book.published ? 'moved to drafts' : 'published to the library'}.`);
      await refresh(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setActionId(null);
    }
  }

  async function remove(book) {
    if (!window.confirm(`Delete “${book.title}” and its uploaded PDF? This cannot be undone.`)) return;
    setActionId(book.id);
    setError('');
    setMessage('');
    try {
      await api.deleteBook(book.id);
      setMessage('Publication deleted.');
      await refresh(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setActionId(null);
    }
  }

  const published = books.filter(book => book.published).length;
  const drafts = books.length - published;
  const visibleBooks = books.filter(book => {
    const matchesQuery = `${book.title} ${book.author || ''} ${book.category || ''}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'published' ? book.published : !book.published);
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="admin-container">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">WORKSPACE / LIBRARY</p>
          <h1>Manage publications</h1>
          <p className="muted">Upload new titles, review drafts, and control what readers can access.</p>
        </div>
        <div className="admin-heading-actions">
          <span className="admin-pill"><span className="admin-live-dot"></span> ADMINISTRATOR</span>
          <Link className="secondary small-button" to="/">View public library ↗</Link>
        </div>
      </div>

      <div className="stats-grid">
        <article className="stat-card stat-total">
          <span className="stat-icon">▤</span>
          <div><span>Total publications</span><b>{books.length}</b><small>Across your collection</small></div>
        </article>
        <article className="stat-card stat-published">
          <span className="stat-icon">↗</span>
          <div><span>Published</span><b>{published}</b><small>Visible in the library</small></div>
        </article>
        <article className="stat-card stat-drafts">
          <span className="stat-icon">◷</span>
          <div><span>Drafts</span><b>{drafts}</b><small>Only you can see these</small></div>
        </article>
      </div>

      {(message || error) && (
        <div className="admin-notices" aria-live="polite">
          {message && <div className="alert success">{message}</div>}
          {error && <div className="alert error">{error}</div>}
        </div>
      )}

      <div className="admin-layout">
        <section className="panel upload-panel">
          <div className="panel-title">
            <div><p className="eyebrow">ADD TO YOUR LIBRARY</p><h2>New publication</h2></div>
            <span className="panel-icon" aria-hidden="true">＋</span>
          </div>
          <p className="muted small">Add publication details and a PDF. You can publish it after upload.</p>

          <form ref={formRef} onSubmit={upload} className="upload-form">
            <label className="field-label">
              Publication title <span>Required</span>
              <input name="title" value={form.title} onChange={change} required maxLength="200" placeholder="Enter a clear title" />
            </label>
            <div className="form-row">
              <label className="field-label">Author or organization
                <input name="author" value={form.author} onChange={change} placeholder="e.g. ARAI Research" />
              </label>
              <label className="field-label">Category
                <input name="category" value={form.category} onChange={change} placeholder="e.g. Engineering" />
              </label>
            </div>
            <label className="field-label">Description <span>Optional</span>
              <textarea name="description" value={form.description} onChange={change} rows="3" placeholder="What should readers know about this publication?" />
            </label>

            <label className="field-label">Book thumbnail <span>Optional · JPEG, PNG, or WebP up to 5 MB</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setThumbnail(event.target.files?.[0] || null)} />
              {thumbnail && <small>{thumbnail.name}</small>}
            </label>

            <div
              className={`file-drop ${dragging ? 'is-dragging' : ''} ${file ? 'has-file' : ''}`}
              onDragOver={event => { event.preventDefault(); setDragging(true); }}
              onDragLeave={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
              }}
              onDrop={event => {
                event.preventDefault();
                setDragging(false);
                chooseFile(event.dataTransfer.files?.[0]);
              }}
            >
              <input
                ref={fileInput}
                className="file-input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={event => chooseFile(event.target.files?.[0])}
              />
              <span className="upload-symbol" aria-hidden="true">⇧</span>
              <b>{file ? file.name : 'Drop your PDF here'}</b>
              <small>{file ? `${formatBytes(file.size)} · Ready to upload` : 'or browse files · PDF up to 100 MB'}</small>
              <button type="button" className="secondary file-browse" onClick={() => fileInput.current?.click()}>
                {file ? 'Choose another file' : 'Browse files'}
              </button>
            </div>

            <button className="primary full upload-submit" disabled={busy}>
              {busy ? <><span className="button-spinner"></span> Uploading publication…</> : 'Upload publication'}
            </button>
            <p className="form-footnote">PDF files only <span>·</span> Maximum size 100 MB</p>
          </form>
        </section>

        <section className="panel books-panel">
          <div className="panel-title books-panel-heading">
            <div><p className="eyebrow">YOUR CONTENT</p><h2>All publications <span className="count-badge">{books.length}</span></h2></div>
            <button className="secondary small-button refresh-button" onClick={() => refresh()} disabled={loading}>
              <span aria-hidden="true">↻</span> {loading ? 'Refreshing' : 'Refresh'}
            </button>
          </div>

          <div className="books-filters">
            <label className="admin-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search publications" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by title, author, category" />
            </label>
            <select aria-label="Filter publication status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>
          </div>

          {loading ? (
            <div className="admin-loading" role="status"><span className="spinner-light"></span>Loading publications…</div>
          ) : books.length === 0 ? (
            <div className="empty-state admin-empty"><span>▤</span><h3>Your library is ready</h3><p className="muted">Upload your first PDF to start building the collection.</p></div>
          ) : visibleBooks.length === 0 ? (
            <div className="empty-state admin-empty"><span>⌕</span><h3>No publications found</h3><p className="muted">Try changing the search or status filter.</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Publication</th><th>PDF file</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {visibleBooks.map(book => (
                    <tr key={book.id}>
                      <td className="publication-cell">
                        <span className="publication-file-icon">PDF</span>
                        <span><b>{book.title}</b><small>{book.author || 'No author'} · {book.category || 'Uncategorized'}</small></span>
                      </td>
                      <td><span className="file-size">{formatBytes(book.fileSize)}</span></td>
                      <td><span className={`status ${book.published ? 'live' : 'draft'}`}><span></span>{book.published ? 'Published' : 'Draft'}</span></td>
                      <td>
                        <div className="actions">
                          <button className="text-action" onClick={() => toggle(book)} disabled={actionId === book.id}>
                            {actionId === book.id ? 'Saving…' : book.published ? 'Unpublish' : 'Publish'}
                          </button>
                          <button className="text-action danger-text" onClick={() => remove(book)} disabled={actionId === book.id}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && visibleBooks.length > 0 && <p className="table-footnote">Showing {visibleBooks.length} of {books.length} publications</p>}
        </section>
      </div>
    </div>
  );
}
