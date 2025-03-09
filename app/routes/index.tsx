// app/routes/home.tsx
import type { Route } from "./+types/index";
import mongoose from "mongoose";
import Book from "~/models/Book";
import User from "~/models/User";
import { Link } from "react-router"; // Make sure to import from react-router-dom
import Button from "~/components/ui/button";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Book Space" },
    { name: "description", content: "Welcome to Book Space!" },
  ];
}

// Loader fetches seeded books (you can keep or remove if no longer needed)
export async function loader({}: Route.LoaderArgs) {
  const users = await User.find().lean();
  const books = await Book.find().lean();

  return {
    dbName: mongoose.connection.name,
    modelNames: mongoose.connection.modelNames(),
    books,
    users,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  // If you need the data from loader, destructure it here:
  // const { dbName, modelNames, users, books } = loaderData;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-6">
      <div className="flex flex-col items-center max-w-xs w-full mx-auto">
        <h1 className="font-semibold text-6xl text-left w-full -mb-4">Book</h1>

        <div className="flex items-center mb-6 w-full h-auto">
          <img
            src="books.svg"
            alt="Book Space Logo"
            className="mr-2 w-32 h-auto"
          />
          <span>
            <h1 className="font-semibold text-6xl text-left w-full -ml-12 mb-8">
              Space
            </h1>
          </span>
        </div>
        <h1 className="text-2xl font-bold mb-2">Dive in with Book Space</h1>
        <p className="text-gray-600 mb-8">Where books meet connection</p>

        <Link
          to="/signin"
          className="w-full bg-[var(--color-primary)] text-white
                 font-medium py-3 rounded-md hover:bg-[var(--color-primary-dark)]
                 transition-colors text-center"
        >
          Get started
        </Link>
      </div>
    </div>
  );
}
