// app/routes/signup.tsx
import { data, Form, NavLink, redirect } from "react-router";
import User from "~/models/User";
import { sessionStorage } from "~/services/session.server";
import type { Route } from "./+types/signup";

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

export default function SignUp({ actionData }: Route.ComponentProps) {
  return (
    <div className="flex flex-col h-screen bg-white p-6">
      <Form
        method="post"
        className="flex flex-col flex-grow max-w-xs w-full mx-auto md:justify-center md:space-y-24"
      >
        {/* Top section: Heading + Inputs + Error */}
        <div>
          <h1 className="text-2xl font-semibold mb-1">Welcome,</h1>
          <p className="text-lg text-gray-700 mb-6">Sign Up to continue</p>

          <input
            type="text"
            name="name"
            placeholder="Name"
            required
            className="w-full mb-4 border border-gray-300 rounded-md p-3
                       focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            required
            className="w-full mb-4 border border-gray-300 rounded-md p-3
                       focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            required
            className="w-full mb-4 border border-gray-300 rounded-md p-3
                       focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />

          {actionData?.error && (
            <div className="text-red-500 mt-2">{actionData.error}</div>
          )}
        </div>

        {/* Bottom section: Button + Link */}
        <div className="mt-auto md:mt-0">
          <button
            type="submit"
            className="w-full bg-[var(--color-primary)] text-white
                       font-medium py-3 rounded-md hover:bg-[var(--color-primary-dark)]
                       transition-colors"
          >
            Sign up
          </button>

          <p className="text-center mt-6">
            Already have an account?{" "}
            <NavLink
              to="/signin"
              className="text-[var(--color-primary)] font-semibold hover:underline"
            >
              Sign in here.
            </NavLink>
          </p>
        </div>
      </Form>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  try {
    const formData = await request.formData();
    const name = formData.get("name")?.toString();
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();

    if (!name || !email || !password) {
      return data({
        error: "All fields (name, email, and password) are required.",
      });
    }

    // Regex:
    // - At least 12 characters,
    // - At least one lowercase letter,
    // - At least one uppercase letter,
    // - At least one digit,
    // - At least one special character.
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{12,}$/;
    if (!passwordRegex.test(password)) {
      return data({
        error:
          "Password must be at least 12 characters long and include uppercase letters, lowercase letters, a number, and a special character.",
      });
    }

    const newUser = Object.fromEntries(formData);
    await User.create(newUser);
    return redirect("/signin");
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
