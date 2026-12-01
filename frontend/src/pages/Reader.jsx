import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import PdfFlipbook from '../components/PdfFlipbook';

export default function Reader() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.publicBooks()
      .then(list => {
        const found = list.find(item => String(item.id) === String(id));
        if (!found) setError('This publication is unavailable or has not been published.');
        else setBook(found);
      })
      .catch(e => setError(e.message));
  }, [id]);

  return (
    <div className="reader-page">
      <div className="reader-heading">
        <Link to="/" className="back-link"><span aria-hidden="true">←</span> Library</Link>
        {book && (
          <div className="reader-book-meta">
            <span className="category-tag">{book.category || 'Publication'}</span>
            <h1>{book.title}</h1>
            <p>{book.author || 'ARAI Digital Library'}</p>
          </div>
        )}
      </div>
      {error && <div className="alert error">{error}</div>}
      {book && <PdfFlipbook pdfUrl={api.pdfUrl(book.id)} />}
    </div>
  );
}
