// components/BookCard.tsx
import React, { useState, useEffect } from "react";
import { Link, useFetcher } from "react-router";
import { Bookmark } from "lucide-react";
import { StarRating } from "./starRating";
import ImageWithSpinner from "./ImageWithSpinner";

interface Book {
  _id: string;
  title: string;
  author: string[];
  genres: string[];
  tags: string[];
  moods: string[];
  coverImage?: {
    url: string;
  };
  createdAt: Date;
  updatedAt: Date;
  rating?: number | null;
  isSaved?: boolean;
}

interface BookCardProps {
  book: Book;
  showBookmark?: boolean;
}

export default function BookCard({ book, showBookmark = true }: BookCardProps) {
  const fetcher = useFetcher();
  // Local state for optimistic update, initialized with the prop value.
  const [optimisticIsSaved, setOptimisticIsSaved] = useState(
    book.isSaved || false,
  );

  // Keep local state in sync with the book prop.
  useEffect(() => {
    setOptimisticIsSaved(book.isSaved || false);
  }, [book.isSaved]);

  // When the user clicks the bookmark button, update UI immediately.
  const handleBookmarkClick = () => {
    setOptimisticIsSaved(!optimisticIsSaved);
  };

  return (
    <li className="bg-white rounded shadow p-3 flex items-start space-x-3">
      <Link to={`/books/${book._id}`} className="flex-shrink-0">
        <ImageWithSpinner
          src={book.coverImage?.url || ""}
          alt={book.title}
          className="w-16 h-24 object-cover"
        />
      </Link>
      <div className="flex-grow">
        <Link to={`/books/${book._id}`} className="block">
          <h3 className="font-medium text-lg">{book.title}</h3>
          <p className="text-sm text-gray-500">
            by {book.author?.join(", ") || "Unknown Author"}
          </p>
          <div className="mt-1 flex items-center space-x-1 text-sm">
            <span className="font-bold">
              {book.rating?.toFixed(2) || "N/A"}
            </span>
            <span>
              <StarRating rating={book.rating ?? 0} />
            </span>
          </div>
        </Link>
      </div>
      {showBookmark && (
        <fetcher.Form method="post">
          <input type="hidden" name="bookId" value={book._id} />
          <button
            type="submit"
            name="_action"
            value="toggleSave"
            onClick={handleBookmarkClick}
            className="text-gray-600 hover:text-gray-900"
            // Disable the button while a submission is in progress
            disabled={fetcher.state !== "idle"}
          >
            <Bookmark
              className="w-5 h-5"
              color={optimisticIsSaved ? "#ff9900" : "#666"}
              fill={optimisticIsSaved ? "#ff9900" : "none"}
            />
          </button>
        </fetcher.Form>
      )}
    </li>
  );
}
