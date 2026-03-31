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
    <div className="flex flex-col items-center justify-center w-full min-h-screen bg-white px-4">
      <div className="w-full max-w-sm border-4 border-black bg-white">
        {/* Header bar */}
        <div className="bg-black px-6 py-4 flex items-center gap-3">
          <div className="w-4 h-4 bg-orange-600 border-2 border-orange-400"></div>
          <h1 className="text-white font-bold text-xl tracking-widest font-mono">
            {mode === "login" ? "SIGN_IN" : "REGISTER"}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-0 p-6">
          {mode === "register" && (
            <div className="flex flex-col mb-4">
              <label className="text-xs font-bold font-mono mb-1 tracking-widest">USERNAME</label>
              <input
                type="text"
                placeholder="enter username"
                value={username}
                onInput={(e) => setUsername((e.target as HTMLInputElement).value)}
                className="border-2 border-black px-3 py-2 font-mono text-sm bg-white focus:outline-none focus:border-orange-600"
                minLength={2}
                maxLength={32}
                required
              />
            </div>
          )}
          <div className="flex flex-col mb-4">
            <label className="text-xs font-bold font-mono mb-1 tracking-widest">EMAIL</label>
            <input
              type="email"
              placeholder="enter email"
              value={email}
              onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
              className="border-2 border-black px-3 py-2 font-mono text-sm bg-white focus:outline-none focus:border-orange-600"
              required
            />
          </div>
          <div className="flex flex-col mb-6">
            <label className="text-xs font-bold font-mono mb-1 tracking-widest">PASSWORD</label>
            <input
              type="password"
              placeholder="enter password"
              value={password}
              onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
              className="border-2 border-black px-3 py-2 font-mono text-sm bg-white focus:outline-none focus:border-orange-600"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          {error && (
            <div className="border-2 border-black bg-orange-50 px-3 py-2 mb-4">
              <p className="text-black text-xs font-mono">ERR: {error}</p>
            </div>
          )}

          <button
            type="submit"
            className="bg-orange-600 border-2 border-black text-white font-bold py-3 font-mono tracking-widest text-sm hover:bg-orange-700 active:translate-y-px transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? "LOADING..." : mode === "login" ? "[ SIGN IN ]" : "[ REGISTER ]"}
          </button>
        </form>

        <div className="border-t-2 border-black px-6 py-4">
          <p className="text-xs font-mono text-center">
            {mode === "login" ? "NO ACCOUNT? " : "HAVE ACCOUNT? "}
            <button
              type="button"
              className="font-bold underline hover:text-orange-600 transition-colors"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {mode === "login" ? "REGISTER" : "SIGN IN"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
