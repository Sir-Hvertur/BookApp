// app/routes/signin.tsx
import { data, Form, NavLink, redirect } from "react-router";
import { authenticator } from "~/services/auth.server";
import { sessionStorage } from "~/services/session.server";
import type { Route } from "./+types/signin";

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

export default function SignIn({ actionData }: Route.ComponentProps) {
  return (
    <div className="flex flex-col h-screen bg-white p-6">
      <Form
        method="post"
        className="flex flex-col flex-grow max-w-xs w-full mx-auto md:justify-center md:space-y-24"
      >
        {/* Top section: Heading + Inputs + Error */}
        <div>
          <h1 className="text-2xl font-semibold mb-1">Welcome,</h1>
          <p className="text-lg text-gray-700 mb-6">Log in to continue</p>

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
            Log in
          </button>

          <p className="text-center mt-6">
            No account?{" "}
            <NavLink
              to="/signup"
              className="text-[var(--color-primary)] font-semibold hover:underline"
            >
              Sign up here.
            </NavLink>
          </p>
        </div>
      </Form>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  try {
    let userId = await authenticator.authenticate("user-pass", request);
    let session = await sessionStorage.getSession(
      request.headers.get("cookie"),
    );
    session.set("authUserId", userId);
    return redirect("/profile", {
      headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
    });
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
