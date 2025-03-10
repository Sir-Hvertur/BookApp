// app/routes/profile.tsx

import {
  Form,
  redirect,
  NavLink,
  useLoaderData,
  useNavigation,
  useSubmit,
} from "react-router";
import { sessionStorage } from "~/services/session.server";
import User from "~/models/User";
import Review from "~/models/Review";
import {
  Bookmark,
  FileText,
  BookOpen,
  Star,
  LogOut,
  ChevronRight,
  Settings,
  Edit,
  Loader2,
  Plus,
  Save,
} from "lucide-react";
import { useState, type ChangeEvent } from "react";

// Loader: fetch user details and reviews count
export async function loader({ request }: any) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // Fetch the user and reviews count
  const user = await User.findById(authUserId).lean();
  if (!user) {
    throw redirect("/signin");
  }
  const reviewsCount = await Review.countDocuments({ user: authUserId });

  return Response.json({
    email: user.email || user.email,
    name: user.name || "",
    image: user.avatarUrl || user.avatarUrl || "/default-avatar.jpeg",
    reviewsCount,
  });
}

// Action: handle updates (name/image) and logout
export async function action({ request }: any) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const userId = session.get("authUserId");

  if (intent === "update") {
    const newName = formData.get("name") as string;
    const newImage = formData.get("image") as string;

    // Update user record with the new name and image
    await User.findByIdAndUpdate(userId, {
      name: newName,
      avatarUrl: newImage,
    });
    return redirect("/profile");
  } else if (intent === "logout") {
    return redirect("/signin", {
      headers: { "Set-Cookie": await sessionStorage.destroySession(session) },
    });
  }

  return null;
}

// Default Profile component
export default function Profile() {
  const { email, name, image, reviewsCount } = useLoaderData() as {
    email: string;
    name: string;
    image: string;
    reviewsCount: number;
  };
  const navigation = useNavigation();
  const submit = useSubmit();
  const [editMode, setEditMode] = useState(false);
  const [newName, setNewName] = useState(name || email.split("@")[0]);
  const [newImage, setNewImage] = useState(image);
  const [processing, setProcessing] = useState(false);

  // Handle file input changes and compress the image
  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const img = new Image();
      img.src = reader.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, 128, 128);
          let quality = 1.0;
          let dataUrl = canvas.toDataURL("image/jpeg", quality);
          // Decrease quality until under 80KB
          while (dataUrl.length > 80 * 1024 && quality > 0.1) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL("image/jpeg", quality);
          }
          setNewImage(dataUrl);
        }
        setProcessing(false);
      };
    };
  }

  // Toggle edit mode and submit changes if needed
  function handleEditButtonClick() {
    if (editMode) {
      // Only submit if changes were made
      if (newName !== name || newImage !== image) {
        const formData = new FormData();
        formData.append("intent", "update");
        formData.append("name", newName);
        formData.append("image", newImage);
        submit(formData, { method: "post" });
      }
      setEditMode(false);
    } else {
      setEditMode(true);
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b bg-white w-full">
        <h1 className="text-xl font-bold">Profile</h1>
        <button
          className="flex items-center text-gray-700 hover:text-gray-900"
          onClick={handleEditButtonClick}
        >
          {editMode ? (
            <>
              <span className="mr-2">Save</span>
              <Save className="w-6 h-6" />
            </>
          ) : (
            <>
              <span className="mr-2">Edit</span>
              <Settings className="w-6 h-6" />
            </>
          )}
        </button>
      </header>

      {/* Main content */}
      <main className="p-4 flex-grow">
        <div className="max-w-xs w-full mx-auto">
          {/* Profile info section */}
          <div className="flex flex-col items-center mt-4">
            <div className="relative cursor-pointer">
              <label htmlFor="file-input" className={editMode ? "group" : ""}>
                <img
                  src={newImage}
                  alt="Profile"
                  className="w-32 h-32 rounded-full border-2 border-green-600"
                />
                {editMode && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-50 transition-opacity">
                    <Plus size={24} className="text-white" />
                  </div>
                )}
              </label>
              {editMode && (
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              )}
              {processing && (
                <Loader2
                  className="animate-spin ml-2 absolute top-0 right-0"
                  size={18}
                />
              )}
            </div>
            {editMode ? (
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-2 text-xl font-bold text-[#1D3811] p-1 border border-gray-300 rounded-md text-center"
              />
            ) : (
              <>
                <h2 className="text-xl font-bold text-[#1D3811] mt-2">
                  {newName}
                </h2>
                <p className="text-gray-600">{email}</p>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="flex space-x-6 mt-4 justify-center">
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

          {/* Navigation Menu */}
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
                <NavLink
                  to="/readinggoals"
                  className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-md shadow-sm"
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-800">Reading Goals</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </NavLink>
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

          <div className="mt-48">
            {!editMode && (
              <Form method="post">
                <input type="hidden" name="intent" value="logout" />
                <button
                  type="submit"
                  className="w-full flex items-center justify-center space-x-2 bg-[var(--color-primary)] text-white py-3 rounded-md hover:bg-[var(--color-primary-dark)] transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Log Out</span>
                </button>
              </Form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
