import { useEffect, useMemo, useState } from "react";
import CyberNav from "../../components/CyberNav";
import EventsList from "./EventsList";
import { useAuth } from "../../context/useAuth";
import { fetchEvents, registerForEvent } from "../../services/bdaccData";

export default function EventsPage() {
  const { user, profile } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [regOpen, setRegOpen] = useState(false);
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    rollNumber: "",
  });
  const [regStatus, setRegStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchEvents()
      .then((res) => {
        if (active) setEvents(res.events);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    if (activeTab === "all") return events;
    return events.filter((e) => e.category === activeTab);
  }, [activeTab, events]);

  const upcomingEvents = filteredEvents.filter(
    (e) => e.status === "open" || new Date(e.date) >= new Date()
  );
  const pastEvents = filteredEvents.filter(
    (e) => e.status !== "open" && new Date(e.date) < new Date()
  );

  const openModal = (eventItem) => {
    setSelectedEvent(eventItem);
    setRegOpen(false);
    setRegStatus({ type: "", message: "" });
    setRegForm({
      name: profile?.full_name || "",
      email: user?.email || "",
      rollNumber: profile?.roll_number || "",
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setSubmitting(true);
    setRegStatus({ type: "", message: "" });

    try {
      await registerForEvent({
        eventId: selectedEvent.id,
        userId: user?.id || null,
        attendeeName: regForm.name,
        attendeeEmail: regForm.email,
        rollNumber: regForm.rollNumber,
      });
      setRegStatus({
        type: "success",
        message: "Registration recorded in Supabase!",
      });
      setRegOpen(false);
    } catch (err) {
      setRegStatus({
        type: "error",
        message: err?.message || "Unable to submit registration right now.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full text-white overflow-hidden font-sans selection:bg-blue-500/30">
      <CyberNav />

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-20">
        <div className="flex flex-col items-center text-center gap-6 mb-14">
          <p className="text-xs font-mono tracking-[0.4em] text-slate-400">
            // WORKSHOPS & COMPETITIONS
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-wide text-[#6fffe9]">
            Club Events
          </h1>

          <div className="flex flex-wrap justify-center gap-3">
            {["all", "workshop", "competition", "seminar", "hackathon"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-full border text-xs font-mono tracking-widest transition-all ${
                  activeTab === tab
                    ? "bg-[#1de9b6] text-black border-[#1de9b6]"
                    : "border-[#1de9b6]/60 text-[#1de9b6] hover:bg-[#1de9b6]/20"
                }`}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 font-mono text-sm">
            Loading events...
          </div>
        ) : (
          <>
            <section className="mb-16">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#6fffe9] mb-8">
                Upcoming & Open Events
              </h2>
              {upcomingEvents.length > 0 ? (
                <EventsList events={upcomingEvents} onSelect={openModal} />
              ) : (
                <p className="text-sm text-slate-400 font-mono">
                  No open events in this category right now. Check past events below.
                </p>
              )}
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-semibold text-[#6fffe9] mb-8">
                Past Events
              </h2>
              <EventsList events={pastEvents} onSelect={openModal} />
            </section>
          </>
        )}
      </div>

      {selectedEvent && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="relative bg-[#0b1b34] max-w-xl w-full rounded-2xl border border-[#1de9b6] shadow-[0_0_40px_#1de9b660] overflow-hidden max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 text-white text-lg hover:text-[#1de9b6]"
              aria-label="Close modal"
            >
              ✕
            </button>

            {selectedEvent.image && (
              <div className="h-56 overflow-hidden">
                <img
                  src={selectedEvent.image}
                  alt={selectedEvent.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 flex flex-col gap-4">
              <h3 className="text-2xl font-semibold text-[#6fffe9] pr-8">
                {selectedEvent.title}
              </h3>

              <div className="text-sm text-gray-300 space-y-1">
                <p>Date: {selectedEvent.date}</p>
                <p>Time: {selectedEvent.time}</p>
                <p>Venue: {selectedEvent.venue}</p>
              </div>

              <div className="max-h-48 overflow-y-auto pr-2 text-gray-300 text-sm leading-relaxed">
                {selectedEvent.longDescription}
              </div>

              {regStatus.message && (
                <p
                  className={`text-xs font-mono ${
                    regStatus.type === "error" ? "text-red-300" : "text-emerald-300"
                  }`}
                >
                  {regStatus.message}
                </p>
              )}

              {selectedEvent.status === "open" && regOpen ? (
                <form onSubmit={handleRegister} className="space-y-3 pt-2 border-t border-white/10">
                  <input
                    required
                    placeholder="Full Name"
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
                  />
                  <input
                    placeholder="Roll Number (optional)"
                    value={regForm.rollNumber}
                    onChange={(e) =>
                      setRegForm({ ...regForm, rollNumber: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-[#1de9b6] text-black font-semibold hover:bg-[#6fffe9] transition disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Confirm Registration"}
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedEvent.status === "open") setRegOpen(true);
                  }}
                  disabled={selectedEvent.status !== "open"}
                  className={`mt-2 py-3 rounded-lg font-semibold transition ${
                    selectedEvent.status === "open"
                      ? "bg-[#1de9b6] text-black hover:bg-[#6fffe9]"
                      : "bg-[#1de9b6]/30 text-black/70 cursor-not-allowed"
                  }`}
                >
                  {selectedEvent.status === "open"
                    ? "Register Now"
                    : "Registration Closed"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
