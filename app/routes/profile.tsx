// app/routes/profile.tsx

import type { Route } from "./+types/profile";
import { Form, redirect, NavLink } from "react-router";
import { sessionStorage } from "~/services/session.server";
import User, { type UserType } from "~/models/User";
import Review from "~/models/Review"; // Import the Review model

import {
  Bookmark,
  FileText,
  BookOpen,
  Star,
  LogOut,
  ChevronRight,
  Settings,
} from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // Fetch user from DB
  const user = await User.findById(authUserId).lean();
  // Count the number of reviews the user has made
  const reviewsCount = await Review.countDocuments({ user: authUserId });

  return Response.json({ user, reviewsCount });
}

export default function Profile({
  loaderData,
}: {
  loaderData: { user: UserType; reviewsCount: number };
}) {
  const { user, reviewsCount } = loaderData;

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Top bar / Header with full-width border */}
      <header className="flex items-center justify-between p-4 border-b bg-white w-full">
        <h1 className="text-xl font-bold">Profile</h1>
        <button className="text-gray-700 hover:text-gray-900">
          <Settings className="w-6 h-6" />
        </button>
      </header>

      {/* Main content */}
      <main className="p-4 flex-grow">
        <div className="max-w-xs w-full mx-auto">
          {/* User info */}
          <div className="flex flex-col items-center mt-4">
            <img
              src={user.avatarUrl || "/default-avatar.jpeg"}
              alt="Avatar"
              className="w-20 h-20 rounded-full object-cover mb-2"
            />
            <h2 className="text-lg font-semibold">{user.name}</h2>
            <p className="text-sm text-gray-500">@{user.email}</p>

            {/* Stats row */}
            <div className="flex space-x-6 mt-4">
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold">{reviewsCount}</span>
                <span className="text-sm text-gray-600">Reviews</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold">0</span>
                <span className="text-sm text-gray-600">Followers</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold">0</span>
                <span className="text-sm text-gray-600">Following</span>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="mt-6">
            <ul className="space-y-2">
              <li>
                <NavLink
                  to="/savedbooks"
                  className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-md shadow-sm"
                >
                  <div className="flex items-center space-x-3">
                    <Bookmark className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-800">Saved books</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </NavLink>
              </li>
              <li>
                <button className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-md shadow-sm">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-800">My notes and quotes</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </li>
              <li>
                <button className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-md shadow-sm">
                  <div className="flex items-center space-x-3">
                    <BookOpen className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-800">My books</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </li>
              <li>
                <NavLink
                  to="/myreviews"
                  className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-md shadow-sm"
                >
                  <div className="flex items-center space-x-3">
                    <Star className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-800">My reviews</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Logout button */}
          <div className="mt-8">
            <Form method="post">
              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-2 bg-[var(--color-primary)] text-white py-3 rounded-md hover:bg-[var(--color-primary-dark)] transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Log Out</span>
              </button>
            </Form>
          </div>
        </div>
      </main>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  return redirect("/signin", {
    headers: { "Set-Cookie": await sessionStorage.destroySession(session) },
  });
}
