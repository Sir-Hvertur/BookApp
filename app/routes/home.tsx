// app/routes/home.tsx
import type { Route } from "./+types/home";
import { Link } from "react-router";
import { Form, redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import Book from "~/models/Book";
import mongoose, { Types } from "mongoose";

export async function loader({ request }: Route.LoaderArgs) {
  // 1) Check if user is logged in
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // 2) Get the query param (if any)
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim() || "";

  // If there's a query, perform a search. Otherwise, get random picks by genre.
  if (query) {
    // Search by title, author, or genre (case-insensitive)
    const searchRegex = new RegExp(query, "i");
    const searchResults = await Book.find({
      $or: [
        { title: searchRegex },
        { author: searchRegex },
        { genres: searchRegex },
      ],
    })
      .limit(20)
      .lean();

    // Convert the _id to a string before sending to the client
    const transformedSearchResults = searchResults.map((book) => ({
      ...book,
      _id: book._id.toString(),
    }));

    return {
      searchResults: transformedSearchResults,
      query,
    };
  } else {
    // 3) Random picks by genre
    // For example, let's pick 3 genres you want to highlight
    const highlightGenres = [
      "Fantasy",
      "Romance",
      "Fiction",
      "Mystery",
      "Science Fiction",
      "Nonfiction",
      "Young Adult",
      "Historical Fiction",
      "Thriller",
      "Horror",
    ];
    // For each genre, we'll get 3 random books
    const genres: { [genre: string]: any[] } = {};

    for (let g of highlightGenres) {
      const books = await Book.aggregate([
        { $match: { genres: g } },
        { $sample: { size: 3 } },
      ]);

      // Convert the _id to a string before sending to the client
      genres[g] = books.map((book) => ({
        ...book,
        _id: book._id.toString(),
      }));
    }

    return {
      genres,
    };
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { genres, searchResults, query } = loaderData;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header / Search Bar */}
      <header className="p-4 bg-white shadow flex items-center">
        <Form method="get" className="flex w-full">
          <input
            type="text"
            name="q"
            defaultValue={query || ""}
            placeholder="Search by title, author, or genre..."
            className="flex-grow border border-gray-300 rounded-l px-3 py-2 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-gray-700 text-white px-4 py-2 rounded-r hover:bg-gray-900"
          >
            Search
          </button>
        </Form>
      </header>

      <main className="p-4 flex-grow mb-12">
        <h1 className="text-xl font-bold mb-4">Welcome to Book Space</h1>

        {/* If user searched, show search results */}
        {searchResults ? (
          <>
            <h2 className="text-lg font-semibold mb-2">
              Search results for: “{query}”
            </h2>
            {searchResults.length > 0 ? (
              <ul className="space-y-2">
                {searchResults.map((book: any) => (
                  <Link key={book._id} to={`/books/${book._id}`}>
                    <li className="p-3 border rounded flex items-start">
                      <img
                        src={book.coverImage?.url}
                        alt={book.title}
                        className="w-12 h-16 object-cover mr-3"
                      />
                      <div>
                        <h3 className="font-medium">{book.title}</h3>
                        <p className="text-sm text-gray-500">
                          by {book.author?.join(", ")} | {book.releaseYear}
                        </p>
                      </div>
                    </li>
                  </Link>
                ))}
              </ul>
            ) : (
              <p>No results found.</p>
            )}
          </>
        ) : (
          <>
            {/* Otherwise, show random picks by genre */}
            {genres &&
              Object.keys(genres).map((genre) => {
                const books = genres[genre];
                if (!books || books.length === 0) return null;

                return (
                  <div key={genre} className="mb-6">
                    {/* Genre heading + "More >" link */}
                    <div className="flex items-center mb-2 px-4">
                      <h2 className="text-lg font-semibold capitalize">
                        {genre} Picks
                      </h2>
                      <Link
                        to={`/genres/${genre}`}
                        className="text-blue-500 text-sm ml-auto lg:ml-4"
                      >
                        More &gt;
                      </Link>
                    </div>

                    {/* Horizontal scroll container */}
                    <div className="flex overflow-x-auto gap-4 px-4">
                      {books.map((book: any) => (
                        <Link
                          key={book._id}
                          to={`/books/${book._id}`}
                          className="w-36 flex-shrink-0 border p-2 rounded text-left"
                        >
                          <img
                            src={book.coverImage?.url}
                            alt={book.title}
                            className="w-full h-48 object-cover mb-2"
                          />
                          <p className="text-sm font-medium">{book.title}</p>
                          <p className="text-xs text-gray-500">
                            {book.author?.join(", ")}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
          </>
        )}
      </main>
    </div>
  );
}
