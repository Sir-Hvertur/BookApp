import React from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeft } from "lucide-react";
import Header from "~/components/Header";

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
    <div className="flex flex-col min-h-screen bg-neutral-50">
      {/* Header with Back Button & Title */}
      <Header title="Choose a genre" onBack={() => navigate(-1)} />

      {/* Main content: grid of genres */}
      <main className="p-4 grid grid-cols-2 gap-4 lg:mb-16">
        {/* Romance */}
        <Link
          to="/genres/Romance"
          className="relative overflow-hidden rounded shadow"
        >
          <ImageWithPlaceholder
            src="/Romance.png"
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
            src="/Thriller.png"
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
            src="/Fiction.png"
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
            src="/Fantasy.png"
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
            src="/Drama.png"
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
            src="/Classics.png"
            alt="Classics"
            className="w-full h-full"
          />
        </Link>
      </main>
    </div>
  );
}
