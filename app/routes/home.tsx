import React, { useState } from "react";
import type { Route } from "./+types/home";
import { redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import Book from "~/models/Book";
import User from "~/models/User";
import SearchBar from "~/components/SearchBar";
import type { FilterType } from "~/components/SearchBar";
import BookCard from "~/components/BookCard";
import GenreSection from "~/components/GenreSection";
import FilterButton from "~/components/ui/filterButton";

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

  // Get the user so we know which books they've saved.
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

    // Convert _id to string and set isSaved.
    const transformedSearchResults = searchResults.map((book) => ({
      ...book,
      _id: book._id.toString(),
      isSaved: savedBookIds.includes(book._id.toString()),
      coverImage:
        book.coverImage && book.coverImage.url
          ? { url: book.coverImage.url }
          : undefined,
    }));

    return {
      searchResults: transformedSearchResults,
      query,
    };
  } else {
    // 3) Random picks by genre.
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
    const genres: { [genre: string]: any[] } = {};

    for (let g of highlightGenres) {
      const books = await Book.aggregate([
        { $match: { genres: g } },
        { $sample: { size: 5 } },
      ]);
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

  // Lift filter state to Home.
  // Initially, all buttons are not toggled (false), meaning all results are shown.
  const [activeFilters, setActiveFilters] = useState<
    Record<FilterType, boolean>
  >({
    author: false,
    title: false,
    genre: false,
  });

  const toggleFilter = (filter: FilterType) => {
    setActiveFilters((prev) => ({ ...prev, [filter]: !prev[filter] }));
  };

  return (
    <div className="flex flex-col min-h-screen lg:items-center bg-neutral-50">
      {/* Header / Search Bar */}
      <header className="p-4 bg-white shadow flex items-center h-16 w-full">
        <SearchBar query={query} activeFilters={activeFilters} />
      </header>

      {/* Filter Buttons rendered just below the header */}
      <div className="w-full  mx-auto mt-0.5 flex justify-center space-x-2  p-2 rounded shadow bg-white">
        <FilterButton
          onClick={() => toggleFilter("author")}
          label="Author"
          active={activeFilters.author}
        />
        <FilterButton
          onClick={() => toggleFilter("title")}
          label="Title"
          active={activeFilters.title}
        />
        <FilterButton
          onClick={() => toggleFilter("genre")}
          label="Genre"
          active={activeFilters.genre}
        />
      </div>

      <main className="p-4 flex-grow mb-12">
        <h1 className="text-xl font-bold mb-8 mt-4 text-center">
          Welcome to Book Space
        </h1>

        {searchResults ? (
          <>
            <h2 className="text-lg font-semibold mb-2">
              Search results for: “{query}”
            </h2>
            {searchResults.length > 0 ? (
              <ul className="space-y-4">
                {searchResults.map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
              </ul>
            ) : (
              <p>No results found.</p>
            )}
          </>
        ) : (
          <>
            {genres &&
              Object.keys(genres).map((genre) => (
                <GenreSection key={genre} genre={genre} books={genres[genre]} />
              ))}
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

    // Toggle logic.
    const index = user.savedBooks.findIndex(
      (id) => id.toString() === bookId.toString(),
    );
    if (index >= 0) {
      user.savedBooks.splice(index, 1); // remove
    } else {
      user.savedBooks.push(bookId as any); // add
    }
    await user.save();

    // Optionally redirect back with the same query so the user remains on results.
    const url = new URL(request.url);
    return redirect(url.pathname + url.search);
  }

  return null;
}
