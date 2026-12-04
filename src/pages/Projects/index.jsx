import { useEffect, useMemo, useState } from "react";
import ProjectCard from "../../components/ProjectCard";
import CyberNav from "../../components/CyberNav";
import LoadingScreen from "../../components/LoadingScreen";
import { fetchProjects } from "../../services/bdaccData";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((res) => {
        if (active) setProjects(res.projects);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <>
      {isLoading && <LoadingScreen />}

      <main
        className={`relative min-h-screen w-full text-white font-sans selection:bg-blue-500/30 transition-opacity duration-500 ${
          isLoading ? "opacity-0" : "opacity-100"
        }`}
      >
        <CyberNav />

        <div className="relative z-10 pt-28 pb-20 px-4">
          <div className="max-w-7xl mx-auto flex flex-col items-center gap-8">
            <div className="text-center">
              <p className="text-xs font-mono tracking-[0.4em] text-slate-400">
                // STUDENT CONSULTANCY & R&D
              </p>
              <h1 className="mt-3 text-4xl md:text-5xl font-bold">
                Our <span className="text-blue-400">Projects</span>
              </h1>
              <p className="mt-3 text-sm md:text-base text-slate-300 max-w-2xl mx-auto">
                Student consultancy engagements, applied AI systems, and full-stack
                data platforms engineered by BDACC.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full border text-xs font-mono tracking-widest transition ${
                    activeCategory === cat
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                      : "border-white/15 text-slate-300 hover:border-cyan-400/50"
                  }`}
                >
                  {cat.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  title={project.title}
                  description={project.description}
                  category={project.category}
                  details={project.details}
                  techStack={project.techStack}
                  clientPartner={project.clientPartner}
                  leadName={project.leadName}
                  githubLink={project.githubLink}
                  visitLink={project.visitLink}
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
