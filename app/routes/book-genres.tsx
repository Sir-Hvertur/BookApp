// app/routes/book-genres.tsx (or "genres/$id.tsx")
import type { Route } from "./+types/book-genres";
import { useLoaderData, Link } from "react-router";
import { redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import Book from "~/models/Book";
import mongoose from "mongoose";
import { StarRating } from "~/components/starRating";
import { ChevronLeft } from "lucide-react";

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

  // 3) Fetch up to 10 books in this genre (random sample)
  const books = await Book.aggregate([
    { $match: { genres: genre } },
    { $sample: { size: 10 } },
  ]);

  // Convert _id to string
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
  const { genre, books } = useLoaderData<typeof loader>();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Top Bar */}
      <header className="flex items-center justify-between p-4 border-b bg-white w-full">
        <Link to="/profile" className="text-gray-700 hover:text-gray-900">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold capitalize">{genre}</h1>
        <div className="w-6 h-6" />
      </header>

      {/* Book List */}
      <main className="p-4 flex-grow mb-16">
        <div className="space-y-4">
          {books.map((book) => {
            // If the title is more than 40 characters, make the text smaller.
            const isLongTitle = book.title && book.title.length > 35;
            const titleClass = isLongTitle
              ? "text-[0.6rem] font-semibold"
              : "text-lg font-semibold";
            const authorClass = isLongTitle
              ? "text-[0.6rem] text-gray-600"
              : "text-sm text-gray-600";

            return (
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
                  <Link to={`/books/${book._id}`} className={titleClass}>
                    {book.title}
                  </Link>
                  <p className={authorClass}>
                    by{" "}
                    {Array.isArray(book.author)
                      ? book.author.join(", ")
                      : book.author}
                  </p>

                  {/* Star Rating */}
                  <div className="flex items-center mt-2">
                    <StarRating rating={book.rating} />
                    <span className="ml-2 text-sm text-gray-600">
                      {book.rating?.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
