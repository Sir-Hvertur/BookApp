// app/routes/profile.tsx
import type { Route } from "./+types/profile";
import { Form, redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import User, { type UserType } from "~/models/User";

// Lucide icons
import {
  Bookmark,
  FileText,
  BookOpen,
  Star,
  LogOut,
  ChevronRight,
  Settings,
  Home,
  Search,
  User as UserIcon,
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
  const user = await User.findById(authUserId)
    // .populate("followers")
    // .populate("following")
    // .populate("reviews")
    .lean();

  // Return the user data as loaderData
  return Response.json({ user });
}

export default function Profile({
  loaderData,
}: {
  loaderData: { user: UserType };
}) {
  const { user } = loaderData;

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50">
      {/* Top bar / Header */}
      <header className="flex items-center justify-between p-4 border-b bg-white">
        <h1 className="text-xl font-bold">Profile</h1>
        <button className="text-gray-700 hover:text-gray-900">
          <Settings className="w-6 h-6" />
        </button>
      </header>

      {/* User info */}
      <div className="flex flex-col items-center mt-4">
        {/* Avatar */}
        <img
          src={user.avatarUrl || "/default-avatar.jpeg"}
          alt="Avatar"
          className="w-20 h-20 rounded-full object-cover mb-2"
        />
        {/* Name + handle */}
        <h2 className="text-lg font-semibold">{user.name}</h2>
        <p className="text-sm text-gray-500">@{user.email}</p>

        {/* Stats row */}
        <div className="flex space-x-6 mt-4">
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold">
              {/* {user.reviews?.length ?? 0} */}0
            </span>
            <span className="text-sm text-gray-600">Reviews</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold">
              {/* {user.followers?.length ?? 0} */}0
            </span>
            <span className="text-sm text-gray-600">Followers</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold">
              {/* {user.following?.length ?? 0} */}0
            </span>
            <span className="text-sm text-gray-600">Following</span>
          </div>
        </div>
      </div>

      {/* Menu items */}
      <div className="mt-6 px-4">
        <ul className="space-y-2">
          <li>
            <button className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-md shadow-sm">
              <div className="flex items-center space-x-3">
                <Bookmark className="w-5 h-5 text-gray-700" />
                <span className="text-gray-800">Saved books</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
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
            <button className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-md shadow-sm">
              <div className="flex items-center space-x-3">
                <Star className="w-5 h-5 text-gray-700" />
                <span className="text-gray-800">My reviews</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </li>
        </ul>
      </div>

      {/* Logout button */}
      <div className="mt-auto px-4 py-4">
        <Form method="post">
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 bg-[var(--color-primary)]
                       text-white py-3 rounded-md hover:bg-[var(--color-primary-dark)]
                       transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Log Out</span>
          </button>
        </Form>
      </div>

      {/* Bottom navigation (if desired) */}
      <nav className="border-t bg-white p-2 flex justify-around">
        <button className="flex flex-col items-center text-gray-600">
          <Home className="w-6 h-6" />
          <span className="text-xs">Home</span>
        </button>
        <button className="flex flex-col items-center text-gray-600">
          <Search className="w-6 h-6" />
          <span className="text-xs">Search</span>
        </button>
        <button className="flex flex-col items-center text-gray-900">
          <UserIcon className="w-6 h-6" />
          <span className="text-xs">Profile</span>
        </button>
      </nav>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  // Get the session
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  // Destroy the session and redirect to the signin page
  return redirect("/signin", {
    headers: { "Set-Cookie": await sessionStorage.destroySession(session) },
  });
}
