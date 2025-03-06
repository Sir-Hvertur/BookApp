// app/routes/home.tsx
import type { Route } from "./+types/index";
import mongoose from "mongoose";
import Book from "~/models/Book";
import User from "~/models/User";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Book Space" },
    { name: "description", content: "Welcome to Book Space!" },
  ];
}

// Loader fetches seeded books
export async function loader({}: Route.LoaderArgs) {
  // Grab all books (or limit to 10 if you have many)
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
  const { dbName, modelNames, users, books } = loaderData;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center">
      <h1 className="text-2xl font-bold mb-4">📚 Book Space</h1>
      <p className="text-gray-600 mb-6">
        Connected to database: <strong>{dbName}</strong>
      </p>
      <p className="text-gray-600 mb-6">
        Models: <strong>{modelNames.join(", ")}</strong>
      </p>

      {/* Display the seeded users */}
      <div className="w-full max-w-xl text-left">
        <h2 className="text-xl font-semibold mb-2">Seeded Users</h2>
        <ul className="space-y-2">
          {users.map((user: any) => (
            <li key={user._id} className="p-3 border rounded">
              <h3 className="font-medium">{user.name}</h3>
              <p className="text-sm text-gray-500">{user.email}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Display the seeded books */}
      <div className="w-full max-w-xl text-left">
        <h2 className="text-xl font-semibold mb-2">Seeded Books</h2>
        <ul className="space-y-2">
          {books.map((book: any) => (
            <li key={book._id} className="p-3 border rounded">
              <h3 className="font-medium">{book.title}</h3>
              <p className="text-sm text-gray-500">
                by {book.author.join(", ")} | {book.releaseYear}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
