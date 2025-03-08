import React from "react";
import { Link } from "react-router";

interface Book {
  _id: string;
  coverImage?: {
    url: string;
  };
  title: string;
}

interface SimilarBooksProps {
  books: Book[];
}

const SimilarBooks: React.FC<SimilarBooksProps> = React.memo(({ books }) => (
  <div className="mb-14">
    <h2 className="text-md font-medium mb-2">Similar books you might like</h2>
    <div className="flex space-x-4 overflow-x-auto">
      {books.map((b) => (
        <Link
          key={b._id}
          to={`/books/${b._id}`}
          className="min-w-[120px] flex flex-col items-center"
        >
          <img
            src={b.coverImage?.url ?? ""}
            alt={b.title}
            className="w-24 h-36 object-cover mb-1 shadow"
          />
          <p className="text-sm text-center">{b.title}</p>
        </Link>
      ))}
    </div>
  </div>
));

export default SimilarBooks;
