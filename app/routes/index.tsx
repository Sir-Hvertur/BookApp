import type { Route } from "./+types/index";
import mongoose from "mongoose";
import Book from "~/models/Book";
import User from "~/models/User";
import { data, Link, redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (authUserId) {
    throw redirect("/home");
  }
  return data(null);
}

export default function Index() {
  return (
    <div className="flex flex-col h-screen bg-white p-6">
      {/* Main content up top */}
      <div className="max-w-xs w-full mx-auto">
        <h1 className="font-semibold text-6xl text-left w-full -mb-4">Book</h1>
        <div className="flex items-center mb-6 w-full h-auto">
          <img
            src="books.svg"
            alt="Book Space Logo"
            className="mr-2 w-32 h-auto"
          />
          <h1 className="font-semibold text-6xl text-left w-full -ml-12 mb-8">
            Space
          </h1>
        </div>
        <div className="text-left text-xl mb-12 mt-12">
          <p>Where books meet connection</p>
          <p>Dive in with Book Space,</p>
        </div>
      </div>

      {/* Button pinned to the bottom */}
      <div className="mt-auto max-w-xs w-full mx-auto">
        <Link
          to="/signin"
          className="block w-full bg-[var(--color-primary)] text-white
                     font-medium py-3 rounded-md text-center
                     hover:bg-[var(--color-primary-dark)] transition-colors"
        >
          Get started
        </Link>
      </div>
    </div>
  );
}
