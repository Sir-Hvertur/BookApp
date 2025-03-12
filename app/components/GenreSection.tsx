// components/GenreSection.tsx
import { Link } from "react-router";
import ImageWithSpinner from "./ImageWithSpinner";

interface Book {
  _id: string;
  title: string;
  coverImage?: { url: string };
}

interface GenreSectionProps {
  genre: string;
  books: Book[];
}

export default function GenreSection({ genre, books }: GenreSectionProps) {
  if (!books.length) return null;
  return (
    <div className="mb-12 p-4 rounded shadow bg-white">
      <div className="flex items-center mb-2 px-4">
        <h2 className="text-lg font-semibold capitalize">{genre} Picks</h2>
        <Link to={`/genres/${genre}`} className="text-sm ml-auto lg:ml-4">
          More &gt;
        </Link>
      </div>
      <div className="flex overflow-x-auto gap-4 px-4 border-0">
        {books.map((book) => (
          <Link
            key={book._id}
            to={`/books/${book._id}`}
            className="w-36 flex-shrink-0 border-0 p-2 rounded text-left"
          >
            <ImageWithSpinner
              src={book.coverImage?.url || ""}
              alt={book.title}
              className="w-full h-48 object-cover mb-2"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
