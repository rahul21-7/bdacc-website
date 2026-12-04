import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ShieldCheck, LogIn, LogOut } from "lucide-react";
import { useAuth } from "../context/useAuth";

const NAV_LINKS = [
  { label: "[EVENTS]", to: "/events" },
  { label: "[BLOGS]", to: "/blogs" },
  { label: "[PROJECTS]", to: "/projects" },
  { label: "[MEMBERS]", to: "/members" },
  { label: "[CONTACT]", to: "/#contact" },
];

export default function CyberNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, profile, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      setMobileOpen(false);
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full px-6 py-4 flex justify-between items-center z-30 border-b border-white/10 bg-[#050510]/80 backdrop-blur-md">
      <Link
        to="/"
        onClick={() => setMobileOpen(false)}
        className="text-xl font-bold tracking-widest text-blue-400 font-mono hover:text-blue-300 transition-colors"
      >
        BDACC
      </Link>

      {/* Desktop Links */}
      <div className="hidden md:flex items-center gap-6 text-xs font-mono tracking-widest text-slate-400">
        {NAV_LINKS.map((item) => {
          const isActive = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`transition-colors hover:text-blue-400 ${
                isActive ? "text-blue-400 font-semibold" : ""
              }`}
            >
              {item.label}
            </Link>
          );
        })}

        {user ? (
          <div className="flex items-center gap-3 pl-2 border-l border-white/10">
            <Link
              to="/portal"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition ${
                pathname === "/portal"
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                  : "border-blue-400/40 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{profile?.full_name ? profile.full_name.split(" ")[0].toUpperCase() : "PORTAL"}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-red-300 hover:border-red-400/40 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-400/40 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 transition"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>[SIGN IN]</span>
          </Link>
        )}
      </div>

      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-label="Toggle navigation menu"
        className="md:hidden p-2 rounded-lg border border-white/10 text-slate-200 hover:border-blue-400/50 transition"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-[#050510]/95 border-b border-white/10 backdrop-blur-lg px-6 py-5 flex flex-col gap-4 text-xs font-mono tracking-widest text-slate-300">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`py-1 hover:text-blue-400 transition-colors ${
                pathname === item.to ? "text-blue-400 font-semibold" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}

          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            {user ? (
              <>
                <Link
                  to="/portal"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 text-cyan-300"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>[PORTAL]</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 text-red-300"
                >
                  <LogOut className="w-4 h-4" />
                  <span>SIGN OUT</span>
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 text-blue-300"
              >
                <LogIn className="w-4 h-4" />
                <span>[SIGN IN / REGISTER]</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
