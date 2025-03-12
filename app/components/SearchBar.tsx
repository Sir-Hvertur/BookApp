import React, { useState, useRef } from "react";
import { Form } from "react-router";
import { Search } from "lucide-react";
import booksData from "../../data/books.json";

export type FilterType = "author" | "title" | "genre";

interface Book {
  title: string;
  author: string[];
  description: string;
  releaseYear: number;
  slug: string;
  pageCount: number;
  rating: number;
  tags: string[];
  moods: string[];
  ratingsCount: number;
  genres: string[];
  coverImage: {
    url: string;
  };
}

interface SearchBarProps {
  query?: string;
  activeFilters: Record<FilterType, boolean>;
}

export default function SearchBar({
  query = "",
  activeFilters,
}: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState(query);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [searching, setSearching] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Determine if all filters are off, in which case treat as if all are active.
  const allFiltersOff =
    !activeFilters.title && !activeFilters.author && !activeFilters.genre;

  // Handler for input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setSelectedIndex(-1);

    if (!value.trim()) {
      setFilteredSuggestions([]);
      setSearching(false);
      return;
    }

    // Set spinner to active
    setSearching(true);

    const lowerValue = value.toLowerCase();
    const suggestionSet = new Set<string>();

    // Loop through books and compute a suggestion string for each match.
    (booksData as Book[]).forEach((book) => {
      let suggestion: string | null = null;
      if (
        (activeFilters.title || allFiltersOff) &&
        book.title.toLowerCase().includes(lowerValue)
      ) {
        suggestion = book.title;
      } else if (activeFilters.author || allFiltersOff) {
        const matchedAuthor = book.author.find((author) =>
          author.toLowerCase().includes(lowerValue),
        );
        if (matchedAuthor) {
          suggestion = matchedAuthor;
        }
      }
      if (!suggestion && (activeFilters.genre || allFiltersOff)) {
        const matchedGenre = book.genres.find((genre) =>
          genre.toLowerCase().includes(lowerValue),
        );
        if (matchedGenre) {
          suggestion = matchedGenre;
        }
      }
      if (suggestion) {
        suggestionSet.add(suggestion);
      }
    });

    // Limit suggestions to 6 unique entries.
    const suggestionsArray = Array.from(suggestionSet).slice(0, 6);
    setFilteredSuggestions(suggestionsArray);
  };

  // When a suggestion is clicked or selected with Enter.
  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setFilteredSuggestions([]);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  // Handle keyboard navigation.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredSuggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prevIndex) =>
        prevIndex < filteredSuggestions.length - 1 ? prevIndex + 1 : prevIndex,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : 0));
    } else if (e.key === "Enter") {
      if (selectedIndex >= 0 && selectedIndex < filteredSuggestions.length) {
        e.preventDefault();
        handleSuggestionClick(filteredSuggestions[selectedIndex]);
      }
    }
  };

  // Clear suggestions on form submission.
  const handleSubmit = (e: React.FormEvent) => {
    setFilteredSuggestions([]);
  };

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <Form method="get" className="relative w-full" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          name="q"
          value={searchQuery}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Search..."
          className="w-full pl-8 pr-10 py-2 rounded-full border-2 border-gray-300 text-gray-800 placeholder-gray-400 focus:outline-none"
          autoComplete="off"
        />
        <button
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2"
        >
          <Search className="w-5 h-5" />
        </button>
        {/* Search spinner for mobile */}
        <div
          id="search-spinner"
          className={`absolute left-2 top-3 w-4 h-4 bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 24 24%27%3E%3Cpath stroke=%27%23000%27 strokeLinecap=%27round%27 strokeLinejoin=%27round%27 strokeWidth=%272%27 d=%27M20 4v5h-.582m0 0a8.001 8.001 0 00-15.356 2m15.356-2H15M4 20v-5h.581m0 0a8.003 8.003 0 0015.357-2M4.581 15H9%27 /%3E%3C/svg%3E')] bg-cover animate-spin transition-opacity ${
            searching ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        />
      </Form>

      {filteredSuggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 z-10">
          {filteredSuggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`p-2 cursor-pointer border-b border-gray-200 ${
                index === selectedIndex ? "bg-gray-200" : ""
              }`}
              onClick={() => handleSuggestionClick(suggestion)}
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
