import { useEffect, useState } from 'react'
import { Routes, Route, Link, useParams } from 'react-router-dom'
import './App.css'

//Home page that displays the search box and the results
function Index() {
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [books, setBooks] = useState([]);
  const MAX_BOOKS = 28;

  useEffect(() => {
    if (!submitted) return;

    fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(submitted)}&has_fulltext=true&`)
      .then((res) => res.json())
      .then((data) => {
        const filtered = (data.docs || []).filter(
          (b) => b.key && b.cover_i && b.title
        );
        setBooks(filtered.slice(0, MAX_BOOKS));
      })
  }, [submitted]);


  function processSubmit(e) {
    e.preventDefault();
    setSubmitted(query);  //Trigger useEffect
  }

  return (
    <div className = "fullPage">
      <h1>Book Search</h1>
      <form onSubmit={processSubmit} className="search-form">
        <input className="search-input" value={query} 
               onChange={(e) => setQuery(e.target.value)}
               placeholder="Enter a book title"
        />
        <button type="submit">Search</button>
      </form>
      <br></br>
      <div id="book-list">
        {books.map((book) => (
          //Create div for each book based on its unique key
          //Each book will display an image of its cover
          //Each cover image will be wrapped in a Link to bring
          //the user to the respective details page
          
          <div key={book.key} className ="book-entry">
            <Link to={`/book/${book.key.split("/").pop()}`}>
              <img className = "book-entry-image"
                src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                alt={book.title}
              />
            </Link>
            <h3>{book.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

//Helper function to clean a book's displayed description
function cleanDescription(originalDescription){
  if(!originalDescription) return 'Description Not Available';

  return originalDescription
    .replace(/-{5,}\s*\*\*Contains\*\*[\s\S]*/i, '')
    .replace(/^Source:.*$/gim, '')
    .replace(/^\[\d+\]:\s.*$/gm, '')
    // Remove standalone URLs
    .replace(/https?:\/\/[^\s]+/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\[([^\]]+)\]\[\d+\]/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    // Remove extra whitespace/newlines
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// Details page when clicking a book to see more information
function BookDetails(){
  const { bookId } = useParams();
  const [book, setBook] = useState(null);
  const [authorName, setAuthor] = useState('');

  //Get book detils
  useEffect(() => {
    fetch(`https://openlibrary.org/works/${bookId}.json`)
    .then((res) => res.json())
    .then((data) => {
      setBook(data);

      //Make fetch api call to get book author's name
      const authorKey = data.authors?.[0]?.author?.key;
      if (authorKey) {
        fetch(`https://openlibrary.org${authorKey}.json`)
          .then((res) => res.json())
          .then((author) => setAuthor(author.name || 'Unknown'));
      }
    });
  }, [bookId])

  if(!book) return <div>Loading Details...</div>

  const originalDescription = book.description?.value || book.description
  const description = cleanDescription(originalDescription);

  return (
    <div id="details-page">
      <img id="details-image"
        src={`https://covers.openlibrary.org/b/id/${book.covers[0]}-L.jpg`}
        alt={book.title}
      />
      <div id = "details-text">
        <h1>{book.title}</h1>
        <p>Author: {authorName || 'Unknown'}</p>
        <p>Publish Date: {book.first_publish_date || 'Unknown'}</p>
        <p>Subjects: {book.subjects?.slice(1,8).join(', ') || 'Unknown'}</p>
        <p>{description}</p>
        <Link to="/">Go Back</Link>
      </div>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/book/:bookId" element={<BookDetails />} />
    </Routes>
  )
}

export default App
