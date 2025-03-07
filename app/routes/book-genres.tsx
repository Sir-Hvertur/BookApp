// app/routes/book-genres.tsx (or "genres/$id.tsx" if using file-based routing)

import type { Route } from "./+types/book-genres"; // <-- Adjust if using a typed route approach
import { useLoaderData, Link } from "react-router";
import { redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import Book from "~/models/Book";
import mongoose from "mongoose";
import { StarRating } from "~/components/starRating";

export async function loader({ request, params }: Route.LoaderArgs) {
  // 1) Check if user is logged in
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // 2) Get the genre from params (e.g. /genres/:id)
  const genre = params.id;
  if (!genre) {
    throw new Error("Genre not specified.");
  }

  // 3) Fetch 10 books in this genre (random sample)
  // If you want the same 3 from the homepage plus 7 more, you'd do more logic here.
  const books = await Book.aggregate([
    { $match: { genres: genre } },
    { $sample: { size: 10 } },
  ]);

  // Convert _id to string for the client
  const transformedBooks = books.map((book) => ({
    ...book,
    _id: book._id.toString(),
  }));

  return {
    genre,
    books: transformedBooks,
  };
}

export default function BookGenres() {
  // 4) Get data from loader
  const { genre, books } = useLoaderData<typeof loader>();

  return (
    <div className="p-4 mb-12">
      {/* Page Title */}
      <h1 className="text-2xl font-bold mb-4 capitalize">{genre} Books</h1>

      {/* Book List */}
      <div className="space-y-4">
        {books.map((book) => (
          <div
            key={book._id}
            className="flex items-start bg-white rounded shadow p-4"
          >
            {/* Cover Image */}
            <Link to={`/books/${book._id}`}>
              <img
                src={book.coverImage?.url}
                alt={book.title}
                className="w-16 h-24 object-cover mr-4"
              />
            </Link>

            {/* Book Info */}
            <div className="flex flex-col">
              {/* Title */}
              <Link to={`/books/${book._id}`} className="text-lg font-semibold">
                {book.title}
              </Link>
              {/* Author(s) */}
              <p className="text-sm text-gray-600">
                by{" "}
                {Array.isArray(book.author)
                  ? book.author.join(", ")
                  : book.author}
              </p>

              {/* Star Rating */}
              <div className="flex items-center mt-2">
                <StarRating rating={book.rating} />
                <span className="ml-2 text-sm text-gray-600">
                  {book.rating.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
