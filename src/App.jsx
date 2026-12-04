import { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { Database, Cpu, BriefcaseBusiness } from "lucide-react";
import HeroAI from "./components/HeroAI";
import CyberNav from "./components/CyberNav";
import Contact from "./components/contact";
import Members from "./pages/Members";
import Events from "./pages/Events";
import Blogs from "./pages/Blogs";
import ProjectsPage from "./pages/Projects";
import AuthPage from "./pages/Auth";
import PortalPage from "./pages/Portal";
import { AuthProvider } from "./context/AuthContext";
import { fetchPortalStats } from "./services/bdaccData";

const INITIATIVES = [
  {
    icon: Database,
    title: "Big Data & Analytics",
    description:
      "Designing relational schemas, SQL pipelines, and exploratory dashboards that turn raw institutional datasets into clear decisions.",
    link: "/events",
    cta: "Explore Workshops",
  },
  {
    icon: Cpu,
    title: "Applied AI & ML Systems",
    description:
      "Building LLM agents, predictive models, and interactive 3D web experiences powered by modern ML and WebGL tooling.",
    link: "/projects",
    cta: "View R&D Projects",
  },
  {
    icon: BriefcaseBusiness,
    title: "Student Consultancy",
    description:
      "Partnering with campus bodies and external teams to deliver structured analytics consulting, KPI modeling, and technical deliverables.",
    link: "/projects",
    cta: "See Case Studies",
  },
];

function Home() {
  const [stats, setStats] = useState({
    projectsCount: 3,
    membersCount: 18,
    eventsCount: 4,
    foundedYear: 2019,
  });

  useEffect(() => {
    let active = true;
    fetchPortalStats().then((data) => {
      if (active) setStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="relative min-h-screen w-full text-white overflow-hidden font-sans selection:bg-blue-500/30">
      <CyberNav />

      {/* HERO CONTAINER */}
      <div className="relative z-10 flex flex-col items-center justify-between min-h-screen px-4 pointer-events-none">
        <div className="h-20 shrink-0" />

        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl w-full">
          <div className="mb-6 px-3 py-1 border border-blue-500/30 bg-blue-900/10 text-blue-300 text-[10px] font-mono tracking-[0.3em] uppercase backdrop-blur-md">
            Big Data Analytics & Consulting Cell • NIT Warangal
          </div>

          <h1
            className="text-7xl md:text-9xl font-black tracking-tighter text-white 
            [text-shadow:0_0_10px_#3b82f6,0_0_20px_#3b82f6,0_0_40px_#3b82f6,0_0_80px_#3b82f6]"
          >
            BDACC
          </h1>

          <p className="mt-8 px-8 py-3 border border-blue-400/50 bg-blue-900/20 backdrop-blur-md rounded-full text-lg md:text-2xl text-white font-light tracking-wide w-fit mx-auto shadow-[0_0_15px_rgba(59,130,246,0.5)] [text-shadow:0_0_10px_#3b82f6]">
            Data <span className="text-blue-300 px-2">•</span> Analytics{" "}
            <span className="text-blue-300 px-2">•</span> Consulting
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4 pointer-events-auto">
            <Link
              to="/projects"
              className="px-6 py-2.5 rounded-xl bg-blue-500/25 border border-blue-400/50 text-blue-100 hover:bg-blue-500/35 transition font-mono text-xs tracking-widest"
            >
              EXPLORE PROJECTS
            </Link>
            <Link
              to="/members"
              className="px-6 py-2.5 rounded-xl bg-black/40 border border-white/15 text-slate-200 hover:border-blue-400/50 transition font-mono text-xs tracking-widest"
            >
              MEET THE TEAM
            </Link>
          </div>
        </div>

        <div className="w-full max-w-5xl pb-12 shrink-0 pointer-events-auto">
          <div className="flex flex-wrap justify-center gap-6 md:gap-10 w-full border-t border-white/10 pt-8">
            <StatItem number={String(stats.projectsCount)} label="Projects" />
            <StatItem number={String(stats.membersCount)} label="Members" />
            <StatItem number={String(stats.eventsCount)} label="Events" />
            <StatItem number={String(stats.foundedYear)} label="Founded" />
          </div>
        </div>
      </div>

      {/* CORE INITIATIVES */}
      <section className="relative z-10 py-20 px-6 md:px-10 lg:px-20 border-t border-white/5 bg-[#050510]/60 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-mono tracking-[0.4em] text-slate-400">
            // INITIATIVES
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mt-3">
            What We <span className="text-blue-400">Build &amp; Advise</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {INITIATIVES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md p-6 flex flex-col justify-between hover:border-blue-400/40 transition"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-4 text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <Link
                    to={item.link}
                    className="mt-5 inline-block text-xs font-mono tracking-widest text-blue-300 hover:text-blue-200"
                  >
                    {item.cta.toUpperCase()} →
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div id="contact" className="relative z-10 pointer-events-auto bg-[#050510]/70">
        <Contact />
      </div>
    </main>
  );
}

function StatItem({ number, label }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-4 rounded-xl border border-white/10 bg-black/35 backdrop-blur-md min-w-[120px]">
      <span className="text-3xl font-black font-mono">{number}</span>
      <span className="text-xs text-blue-400 uppercase tracking-widest mt-1 font-mono text-center">
        {label}
      </span>
    </div>
  );
}

function ScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <AuthProvider>
      <div className="relative min-h-screen bg-[#020617] text-white">
        {/* Single persistent WebGL scene across all routes to preserve GPU lifecycles */}
        <HeroAI />
        <ScrollHandler />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/members" element={<Members />} />
          <Route path="/events" element={<Events />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/portal" element={<PortalPage />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
