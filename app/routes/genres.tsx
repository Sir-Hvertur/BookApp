import React from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeft } from "lucide-react";

// A simple image wrapper that shows a skeleton placeholder until the image loads.
function ImageWithPlaceholder({ src, alt, className = "" }: any) {
  const [loaded, setLoaded] = React.useState(false);

  return (
    <div className={`relative ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-200 animate-pulse">
          <span className="sr-only">Loading image...</span>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

export default function GenrePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header with Back Button & Title */}
      <header className="p-4 bg-white shadow flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="mr-3 text-gray-600 hover:text-gray-900"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-semibold">Choose a genre</h1>
      </header>

      {/* Main content: grid of genres */}
      <main className="p-4 grid grid-cols-2 gap-4">
        {/* Romance */}
        <Link
          to="/genres/Romance"
          className="relative overflow-hidden rounded shadow"
        >
          <ImageWithPlaceholder
            src="/Romance.svg"
            alt="Romance"
            className="w-full h-full"
          />
        </Link>

        {/* Thriller */}
        <Link
          to="/genres/Thriller"
          className="relative overflow-hidden rounded shadow"
        >
          <ImageWithPlaceholder
            src="/Thriller.svg"
            alt="Thriller"
            className="w-full h-full"
          />
        </Link>

        {/* Fiction */}
        <Link
          to="/genres/Fiction"
          className="relative overflow-hidden rounded shadow"
        >
          <ImageWithPlaceholder
            src="/Fiction.svg"
            alt="Fiction"
            className="w-full h-full"
          />
        </Link>

        {/* Fantasy */}
        <Link
          to="/genres/Fantasy"
          className="relative overflow-hidden rounded shadow"
        >
          <ImageWithPlaceholder
            src="/Fantasy.svg"
            alt="Fantasy"
            className="w-full h-full"
          />
        </Link>

        {/* Drama */}
        <Link
          to="/genres/Drama"
          className="relative overflow-hidden rounded shadow"
        >
          <ImageWithPlaceholder
            src="/Drama.svg"
            alt="Drama"
            className="w-full h-full"
          />
        </Link>

        {/* Classics */}
        <Link
          to="/genres/Classics"
          className="relative overflow-hidden rounded shadow"
        >
          <ImageWithPlaceholder
            src="/Classics.svg"
            alt="Classics"
            className="w-full h-full"
          />
        </Link>
      </main>
    </div>
  );
}
