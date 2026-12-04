import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Lock, Mail, User, Hash } from "lucide-react";
import CyberNav from "../components/CyberNav";
import { useAuth } from "../context/useAuth";

export default function AuthPage() {
  const { user, signIn, signUp, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  if (user) {
    return <Navigate to="/portal" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      if (mode === "signin") {
        await signIn(email.trim(), password);
        navigate("/portal");
      } else {
        const result = await signUp({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          rollNumber: rollNumber.trim(),
        });

        if (result?.session) {
          navigate("/portal");
        } else {
          setFeedback({
            type: "success",
            text: "Account created! Check your inbox to verify your email before signing in.",
          });
        }
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Authentication failed. Please check your credentials.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full text-white font-sans selection:bg-blue-500/30">
      <CyberNav />

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 pt-24 pb-12">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/50 backdrop-blur-xl p-8 shadow-[0_0_40px_rgba(37,99,235,0.2)]">
          <p className="text-xs font-mono tracking-[0.35em] text-blue-300/80">
            // SUPABASE AUTH
          </p>
          <h1 className="mt-2 text-2xl font-bold">
            {mode === "signin" ? "Member Sign In" : "Create Portal Account"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Access the BDACC portal to register for events and manage club records.
          </p>

          {!isConfigured && (
            <div className="mt-4 rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              Supabase environment variables are not configured in this build.
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/5 border border-white/10 text-xs font-mono">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setFeedback({ type: "", text: "" });
              }}
              className={`py-2 rounded-lg transition ${
                mode === "signin"
                  ? "bg-blue-500/30 text-blue-200 border border-blue-400/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              SIGN IN
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setFeedback({ type: "", text: "" });
              }}
              className={`py-2 rounded-lg transition ${
                mode === "signup"
                  ? "bg-blue-500/30 text-blue-200 border border-blue-400/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              SIGN UP
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label className="text-xs font-mono tracking-widest text-slate-400">
                    FULL NAME
                  </label>
                  <div className="relative mt-1.5">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dasari Rahul"
                      className="w-full rounded-xl border border-white/10 bg-black/50 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-400/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono tracking-widest text-slate-400">
                    ROLL NUMBER
                  </label>
                  <div className="relative mt-1.5">
                    <Hash className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="24CSB1A12"
                      className="w-full rounded-xl border border-white/10 bg-black/50 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-400/50"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-mono tracking-widest text-slate-400">
                EMAIL
              </label>
              <div className="relative mt-1.5">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@student.nitw.ac.in"
                  className="w-full rounded-xl border border-white/10 bg-black/50 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-400/50"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-mono tracking-widest text-slate-400">
                PASSWORD
              </label>
              <div className="relative mt-1.5">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-black/50 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-400/50"
                />
              </div>
            </div>

            {feedback.text && (
              <p
                className={`text-xs font-mono ${
                  feedback.type === "error" ? "text-red-300" : "text-emerald-300"
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="w-full py-3 rounded-xl bg-blue-500/25 border border-blue-400/50 text-blue-100 hover:bg-blue-500/35 transition font-mono text-xs tracking-widest disabled:opacity-50"
            >
              {submitting
                ? "AUTHENTICATING..."
                : mode === "signin"
                ? "SIGN IN TO PORTAL"
                : "CREATE ACCOUNT"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
