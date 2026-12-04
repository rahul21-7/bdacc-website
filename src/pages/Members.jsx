import { useEffect, useState } from "react";
import CyberNav from "../components/CyberNav";
import MemberCard from "../components/MemberCard";
import { fetchMembers } from "../services/bdaccData";

const ROLE_TIERS = [
  { key: "gen sec", title: "General Secretary" },
  { key: "additional secs(4th years)", title: "Additional Secretaries (4th Years)" },
  { key: "joint secs(3rd years)", title: "Joint Secretaries (3rd Years)" },
  { key: "executives(2nd years)", title: "Executives (2nd Years)" },
  { key: "volunteers(1st years)", title: "Volunteers (1st Years)" },
];

export default function Members() {
  const [members, setMembers] = useState([]);
  const [source, setSource] = useState("supabase");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchMembers();
        if (!active) return;
        setMembers(result.members);
        setSource(result.source);
      } catch (err) {
        console.error("Error loading members:", err);
        if (active) setError("Unable to load members right now.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const normalizeRole = (role) => (role || "").toLowerCase().trim();
  const knownKeys = new Set(ROLE_TIERS.map((t) => t.key));
  const otherMembers = members.filter((m) => !knownKeys.has(normalizeRole(m.role)));

  return (
    <main className="relative min-h-screen w-full text-white overflow-hidden font-sans selection:bg-blue-500/30">
      <CyberNav />

      {loading ? (
        <div className="relative z-10 min-h-screen flex items-center justify-center text-slate-300 font-mono text-sm">
          Loading team roster...
        </div>
      ) : error ? (
        <div className="relative z-10 min-h-screen flex items-center justify-center text-red-300 font-mono text-sm">
          {error}
        </div>
      ) : (
        <div className="relative z-10 flex flex-col items-center min-h-screen px-4 pt-32 pb-16">
          <div className="max-w-6xl w-full">
            <p className="text-xs font-mono tracking-[0.4em] text-slate-400 text-center">
              // TEAM ROSTER {source === "supabase" ? "• SUPABASE" : ""}
            </p>
            <h1 className="mt-3 text-3xl md:text-5xl font-bold text-center">
              Meet the <span className="text-blue-400">BDACC Team</span>
            </h1>
            <p className="mt-4 text-sm md:text-base text-slate-300 text-center max-w-2xl mx-auto">
              The engineers, analysts, and student consultants driving BDACC&apos;s
              initiatives, events, and projects at NIT Warangal.
            </p>

            <div className="mt-12 space-y-12">
              {ROLE_TIERS.map((tier) => {
                const list = members.filter(
                  (m) => normalizeRole(m.role) === tier.key
                );
                return (
                  <Section key={tier.key} title={tier.title}>
                    {list.map((member) => (
                      <MemberCard key={member.id} {...member} />
                    ))}
                  </Section>
                );
              })}

              {otherMembers.length > 0 && (
                <Section title="Core & Associates">
                  {otherMembers.map((member) => (
                    <MemberCard key={member.id} {...member} />
                  ))}
                </Section>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Section({ title, children }) {
  if (!children.length) return null;

  return (
    <section className="mb-16">
      <h2 className="text-2xl font-semibold text-blue-300 mb-6">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {children}
      </div>
    </section>
  );
}
