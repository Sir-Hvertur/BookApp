// app/routes/genre.tsx
import type { Route } from "./+types/genres";
import { Link } from "react-router";
import { useNavigate } from "react-router";
import { ChevronLeft } from "lucide-react";

export default function GenrePage({}: Route.ComponentProps) {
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
          <img
            src="/Romance.svg"
            alt="Romance"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Thriller */}
        <Link
          to="/genres/Thriller"
          className="relative overflow-hidden rounded shadow"
        >
          <img
            src="/Thriller.svg"
            alt="Thriller"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Fiction */}
        <Link
          to="/genres/Fiction"
          className="relative overflow-hidden rounded shadow"
        >
          <img
            src="/Fiction.svg"
            alt="Fiction"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Fantasy */}
        <Link
          to="/genres/Fantasy"
          className="relative overflow-hidden rounded shadow"
        >
          <img
            src="/Fantasy.svg"
            alt="Fantasy"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Drama */}
        <Link
          to="/genres/Drama"
          className="relative overflow-hidden rounded shadow"
        >
          <img
            src="/Drama.svg"
            alt="Drama"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Classics */}
        <Link
          to="/genres/Classics"
          className="relative overflow-hidden rounded shadow"
        >
          <img
            src="/Classics.svg"
            alt="Classics"
            className="w-full h-full object-cover"
          />
        </Link>
      </main>
    </div>
  );
}
