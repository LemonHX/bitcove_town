import { useState } from "preact/hooks";
import { useLocation } from "wouter-preact";
import { api } from "@/utils/api";
import { authUser, type AuthUser } from "@/store/auth";

export function SignIn() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const path = mode === "login" ? "/auth/login" : "/auth/register";
    const body = mode === "login" ? { email, password } : { email, password, username };

    const { data, error: err } = await api<AuthUser>("POST", path, body);
    setLoading(false);

    if (err) {
      setError(err);
      return;
    }

    if (data) {
      authUser.value = { ...data, skin: data.skin ?? "009" };
      const returnTo = new URLSearchParams(window.location.search).get("returnTo");
      navigate(returnTo ?? "/app");
    }
  };

  return (
    <div className="flex flex-col items-center w-full pt-40">
      <div className="w-80 bg-base-200 rounded-lg p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-center mb-6">
          {mode === "login" ? "Sign In" : "Create Account"}
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === "register" && (
            <input
              type="text"
              placeholder="Username"
              value={username}
              onInput={(e) => setUsername((e.target as HTMLInputElement).value)}
              className="input input-bordered w-full"
              minLength={2}
              maxLength={32}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
            className="input input-bordered w-full"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
            className="input input-bordered w-full"
            minLength={8}
            maxLength={128}
            required
          />

          {error && <p className="text-error text-sm">{error}</p>}

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Loading..." : mode === "login" ? "Sign In" : "Register"}
          </button>
        </form>

        <p className="text-center text-sm mt-4">
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            className="link link-primary"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Register" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}
