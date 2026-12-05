import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Calendar, FolderKanban, Users, Plus, Trash2, CheckCircle2, RefreshCw } from "lucide-react";
import CyberNav from "../components/CyberNav";
import { useAuth } from "../context/useAuth";
import {
  createEventRecord,
  createMemberRecord,
  createProjectRecord,
  deleteEventRecord,
  deleteProjectRecord,
  fetchEvents,
  fetchMembers,
  fetchProjects,
  toggleMemberApprovalRecord,
  updateEventStatusRecord,
} from "../services/bdaccData";

export default function PortalPage() {
  const { user, profile, profileError, loading, isStaff, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");

  const [eventForm, setEventForm] = useState({
    title: "",
    category: "workshop",
    date: "",
    time: "",
    venue: "",
    shortDescription: "",
  });

  const [projectForm, setProjectForm] = useState({
    title: "",
    category: "Student Consultancy",
    description: "",
    techStack: "",
    clientPartner: "",
    githubLink: "",
  });

  const [memberForm, setMemberForm] = useState({
    name: "",
    rollNumber: "",
    role: "Executives(2nd years)",
    teamLead: "",
    linkedin: "",
    github: "",
  });

  const loadAll = useCallback(async () => {
    const [evtRes, projRes, memRes] = await Promise.all([
      fetchEvents(),
      fetchProjects(),
      fetchMembers({ includeUnapproved: true }),
    ]);
    setEvents(evtRes.events);
    setProjects(projRes.projects);
    setMembers(memRes.members);
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;

    Promise.all([
      fetchEvents(),
      fetchProjects(),
      fetchMembers({ includeUnapproved: true }),
    ]).then(([evtRes, projRes, memRes]) => {
      if (!active) return;
      setEvents(evtRes.events);
      setProjects(projRes.projects);
      setMembers(memRes.members);
    });

    return () => {
      active = false;
    };
  }, [user]);

  if (!loading && !user) {
    return <Navigate to="/auth" replace />;
  }

  const runStaffAction = async (actionFn, successMsg) => {
    setStatusMsg("");
    try {
      await actionFn();
      await loadAll();
      if (successMsg) setStatusMsg(successMsg);
    } catch (err) {
      setStatusMsg(err?.message || "Action failed (requires staff role).");
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    try {
      await createEventRecord(eventForm);
      setEventForm({
        title: "",
        category: "workshop",
        date: "",
        time: "",
        venue: "",
        shortDescription: "",
      });
      setStatusMsg("Event published to Supabase.");
      await loadAll();
    } catch (err) {
      setStatusMsg(err?.message || "Failed to publish event (requires staff role).");
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    try {
      await createProjectRecord(projectForm);
      setProjectForm({
        title: "",
        category: "Student Consultancy",
        description: "",
        techStack: "",
        clientPartner: "",
        githubLink: "",
      });
      setStatusMsg("Project added to Supabase.");
      await loadAll();
    } catch (err) {
      setStatusMsg(err?.message || "Failed to add project (requires staff role).");
    }
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    try {
      await createMemberRecord(memberForm);
      setMemberForm({
        name: "",
        rollNumber: "",
        role: "Executives(2nd years)",
        teamLead: "",
        linkedin: "",
        github: "",
      });
      setStatusMsg("Member record saved to Supabase.");
      await loadAll();
    } catch (err) {
      setStatusMsg(err?.message || "Failed to add member (requires staff role).");
    }
  };

  return (
    <main className="relative min-h-screen w-full text-white font-sans selection:bg-blue-500/30">
      <CyberNav />

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-28 pb-16">
        <div className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-mono tracking-[0.35em] text-cyan-300">
              // SUPABASE PORTAL
            </p>
            <h1 className="mt-2 text-2xl md:text-3xl font-bold">
              Welcome, {profile?.full_name || user?.email}
            </h1>
            <p className="mt-1 text-sm text-slate-400 flex flex-wrap items-center gap-2">
              <span>
                {profile?.roll_number ? `Roll No: ${profile.roll_number} • ` : ""}
                Role:{" "}
                <span className="text-blue-300 font-mono uppercase">
                  {profile?.role || "member (no profile row)"}
                </span>
              </span>
              <button
                type="button"
                onClick={refreshProfile}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-white/15 text-xs font-mono text-slate-300 hover:border-cyan-400 hover:text-cyan-200 transition"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refresh</span>
              </button>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "events", label: "Events", icon: Calendar },
              { id: "projects", label: "Projects", icon: FolderKanban },
              { id: "members", label: "Members", icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-mono tracking-widest transition ${
                    activeTab === tab.id
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                      : "border-white/10 bg-white/5 text-slate-300 hover:border-white/30"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label.toUpperCase()}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!isStaff && (
          <div className="mt-6 rounded-xl border border-blue-400/30 bg-blue-500/10 px-5 py-4 text-sm text-blue-100 space-y-1">
            <p>
              You are signed in with a standard <span className="font-mono">member</span>{" "}
              profile. Supabase Row Level Security (RLS) restricts write operations to{" "}
              <span className="font-mono">lead</span> and{" "}
              <span className="font-mono">admin</span> roles.
            </p>
            {profileError && (
              <p className="text-xs font-mono text-amber-300">
                Profile lookup error: {profileError}
              </p>
            )}
            {!profile && !profileError && (
              <p className="text-xs font-mono text-amber-300">
                No row found in public.profiles for user {user?.email}. Run schema.sql and upsert your row in public.profiles, then click Refresh.
              </p>
            )}
          </div>
        )}

        {statusMsg && (
          <div className="mt-4 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-3 text-xs font-mono text-cyan-200">
            {statusMsg}
          </div>
        )}

        {activeTab === "events" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {isStaff && (
              <form
                onSubmit={handleCreateEvent}
                className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-6 space-y-3 h-fit"
              >
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-cyan-300" />
                  <span>Publish Event</span>
                </h2>
                <input
                  required
                  placeholder="Event title"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <select
                  value={eventForm.category}
                  onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                >
                  <option value="workshop">Workshop</option>
                  <option value="competition">Competition</option>
                  <option value="seminar">Seminar</option>
                  <option value="hackathon">Hackathon</option>
                </select>
                <input
                  type="date"
                  required
                  value={eventForm.date}
                  onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Time (e.g. 6:00 PM)"
                  value={eventForm.time}
                  onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Venue"
                  value={eventForm.venue}
                  onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Short description"
                  value={eventForm.shortDescription}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, shortDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-mono tracking-widest hover:bg-cyan-500/30"
                >
                  CREATE EVENT
                </button>
              </form>
            )}

            <div className={`${isStaff ? "lg:col-span-2" : "lg:col-span-3"} space-y-4`}>
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-300">
                      {evt.category} • {evt.date}
                    </span>
                    <h3 className="text-lg font-semibold mt-1">{evt.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{evt.venue}</p>
                  </div>

                  {isStaff && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          runStaffAction(
                            () =>
                              updateEventStatusRecord(
                                evt.id,
                                evt.status === "open" ? "closed" : "open"
                              ),
                            "Event status updated."
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono hover:border-cyan-400"
                      >
                        {evt.status === "open" ? "CLOSE REG" : "REOPEN REG"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runStaffAction(
                            () => deleteEventRecord(evt.id),
                            "Event deleted."
                          )
                        }
                        className="p-2 rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/15"
                        aria-label="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {isStaff && (
              <form
                onSubmit={handleCreateProject}
                className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-6 space-y-3 h-fit"
              >
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-cyan-300" />
                  <span>Add Project</span>
                </h2>
                <input
                  required
                  placeholder="Project title"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <select
                  value={projectForm.category}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                >
                  <option value="Student Consultancy">Student Consultancy</option>
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="Web Development">Web Development</option>
                </select>
                <input
                  placeholder="Client / Partner"
                  value={projectForm.clientPartner}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, clientPartner: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Tech stack (comma-separated)"
                  value={projectForm.techStack}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, techStack: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <input
                  placeholder="GitHub URL"
                  value={projectForm.githubLink}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, githubLink: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Project description"
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-mono tracking-widest hover:bg-cyan-500/30"
                >
                  SAVE PROJECT
                </button>
              </form>
            )}

            <div className={`${isStaff ? "lg:col-span-2" : "lg:col-span-3"} space-y-4`}>
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-300">
                      {proj.category}
                      {proj.clientPartner ? ` • ${proj.clientPartner}` : ""}
                    </span>
                    <h3 className="text-lg font-semibold mt-1">{proj.title}</h3>
                    <p className="text-sm text-slate-300 mt-1">{proj.description}</p>
                  </div>
                  {isStaff && (
                    <button
                      type="button"
                      onClick={() =>
                        runStaffAction(
                          () => deleteProjectRecord(proj.id),
                          "Project deleted."
                        )
                      }
                      className="p-2 rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/15 shrink-0"
                      aria-label="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "members" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {isStaff && (
              <form
                onSubmit={handleCreateMember}
                className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-6 space-y-3 h-fit"
              >
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-cyan-300" />
                  <span>Add Member Record</span>
                </h2>
                <input
                  required
                  placeholder="Full name"
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Roll number"
                  value={memberForm.rollNumber}
                  onChange={(e) =>
                    setMemberForm({ ...memberForm, rollNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <select
                  value={memberForm.role}
                  onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                >
                  <option value="Gen Sec">Gen Sec</option>
                  <option value="Additional Secs(4th years)">Additional Secs (4th years)</option>
                  <option value="Joint Secs(3rd years)">Joint Secs (3rd years)</option>
                  <option value="Executives(2nd years)">Executives (2nd years)</option>
                  <option value="Volunteers(1st years)">Volunteers (1st years)</option>
                </select>
                <input
                  placeholder="Team Lead domain (optional)"
                  value={memberForm.teamLead}
                  onChange={(e) =>
                    setMemberForm({ ...memberForm, teamLead: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <input
                  placeholder="LinkedIn URL"
                  value={memberForm.linkedin}
                  onChange={(e) =>
                    setMemberForm({ ...memberForm, linkedin: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <input
                  placeholder="GitHub URL"
                  value={memberForm.github}
                  onChange={(e) =>
                    setMemberForm({ ...memberForm, github: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-mono tracking-widest hover:bg-cyan-500/30"
                >
                  ADD MEMBER
                </button>
              </form>
            )}

            <div className={`${isStaff ? "lg:col-span-2" : "lg:col-span-3"} space-y-3`}>
              {members.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold">{m.name}</h3>
                    <p className="text-xs font-mono text-slate-400">
                      {m.role} {m.rollNumber ? `• ${m.rollNumber}` : ""}
                    </p>
                  </div>
                  {isStaff && !String(m.id).startsWith("sheet-") && (
                    <button
                      type="button"
                      onClick={() =>
                        runStaffAction(
                          () => toggleMemberApprovalRecord(m.id, !m.approved),
                          "Member approval updated."
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono ${
                        m.approved
                          ? "border-emerald-400/40 text-emerald-300"
                          : "border-amber-400/40 text-amber-300"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{m.approved ? "APPROVED" : "APPROVE"}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
