// app/routes/home.tsx
import type { Route } from "./+types/home";
import { Link } from "react-router";
import { Form, redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import Book from "~/models/Book";
import User from "~/models/User";
import { Bookmark } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim() || "";

  // Get the user so we know which books they've saved
  const user = await User.findById(authUserId).lean();
  const savedBookIds = user?.savedBooks?.map((id) => id.toString()) ?? [];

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

    // Convert _id to string and set isSaved
    const transformedSearchResults = searchResults.map((book) => ({
      ...book,
      _id: book._id.toString(),
      isSaved: savedBookIds.includes(book._id.toString()),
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
              <ul className="space-y-4">
                {searchResults.map((book) => (
                  <li
                    key={book._id}
                    className="border rounded p-3 flex items-start space-x-3"
                  >
                    {/* Cover image & main info */}
                    <Link to={`/books/${book._id}`} className="flex-shrink-0">
                      <img
                        src={book.coverImage?.url || ""}
                        alt={book.title}
                        className="w-16 h-24 object-cover"
                      />
                    </Link>

                    {/* Book title, author, rating, reading mode */}
                    <div className="flex-grow">
                      <Link to={`/books/${book._id}`} className="block">
                        <h3 className="font-medium text-lg">{book.title}</h3>
                        <p className="text-sm text-gray-500">
                          by {book.author?.join(", ") || "Unknown Author"}
                        </p>
                        {/* Rating */}
                        <div className="mt-1 flex items-center space-x-1 text-sm">
                          <span className="font-bold">
                            {book.rating?.toFixed(2) || "N/A"}
                          </span>
                          <span className="text-yellow-500">★</span>
                          {/* Insert star icons if desired */}
                        </div>
                      </Link>

                      {/* Reading mode button */}
                      <div className="mt-2">
                        <button className="border border-gray-300 px-3 py-1 text-sm rounded hover:bg-gray-100">
                          Reading mode
                        </button>
                      </div>
                    </div>

                    {/* Bookmark icon on the right to toggle save */}
                    <Form method="post" replace>
                      <input type="hidden" name="bookId" value={book._id} />
                      <button
                        type="submit"
                        name="_action"
                        value="toggleSave"
                        className="text-gray-600 hover:text-gray-900"
                      >
                        <Bookmark
                          className="w-5 h-5"
                          color={book.isSaved ? "#ff9900" : "#666"}
                          fill={book.isSaved ? "#ff9900" : "none"}
                        />
                      </button>
                    </Form>
                  </li>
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

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  const formData = await request.formData();
  const _action = formData.get("_action");
  const bookId = formData.get("bookId");

  if (_action === "toggleSave" && bookId) {
    const user = await User.findById(authUserId);
    if (!user) throw new Error("User not found");

    // Toggle logic
    const index = user.savedBooks.findIndex(
      (id) => id.toString() === bookId.toString(),
    );
    if (index >= 0) {
      user.savedBooks.splice(index, 1); // remove
    } else {
      user.savedBooks.push(bookId as any); // add
    }
    await user.save();

    // Optionally redirect back with the same query so the user remains on results
    const url = new URL(request.url);
    return redirect(url.pathname + url.search);
  }

  return null;
}
