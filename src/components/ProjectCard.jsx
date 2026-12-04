import { useState } from "react";
import { Globe, Github } from "lucide-react";

export default function ProjectCard({
  title,
  description,
  category,
  details,
  techStack = [],
  clientPartner,
  leadName,
  githubLink,
  visitLink,
}) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="group h-[410px] w-full max-w-sm [perspective:1000px] cursor-pointer hover:scale-[1.02] transition-all shadow-lg"
      onClick={() => setIsFlipped((prev) => !prev)}
    >
      <div
        className={`relative h-full w-full rounded-xl transition-all duration-700 [transform-style:preserve-3d] ${
          isFlipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* FRONT SIDE */}
        <div className="absolute inset-0 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-[#06b6d4]/30 p-7 shadow-lg [backface-visibility:hidden] flex flex-col justify-between">
          <div>
            <span className="text-[#06b6d4] font-bold uppercase tracking-widest text-xs font-mono">
              {category}
            </span>
            <h3 className="text-white text-xl font-bold mt-2">{title}</h3>
            {clientPartner && (
              <p className="text-xs font-mono text-blue-300/80 mt-1">
                Partner: {clientPartner}
              </p>
            )}
            <p className="text-slate-300 text-sm mt-3 overflow-y-auto max-h-28 hide-scrollbar break-words leading-relaxed">
              {description}
            </p>

            {techStack.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {techStack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/25 text-[11px] font-mono text-cyan-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/5">
            <span className="text-[11px] font-mono text-slate-400">
              Click card for details
            </span>
            <div className="flex items-center gap-3">
              {githubLink && (
                <a
                  href={githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${title} GitHub`}
                  className="text-white hover:text-[#06b6d4] transition"
                >
                  <Github className="w-5 h-5" />
                </a>
              )}
              {visitLink && (
                <a
                  href={visitLink}
                  target={visitLink.startsWith("/") ? "_self" : "_blank"}
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${title} Live link`}
                  className="text-white hover:text-[#06b6d4] transition"
                >
                  <Globe className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* BACK SIDE */}
        <div className="absolute inset-0 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-[#06b6d4]/40 p-7 text-white shadow-xl [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col justify-between">
          <div>
            <h4 className="text-[#06b6d4] font-bold font-mono text-xs tracking-widest uppercase mb-2">
              Architecture & Scope
            </h4>
            <p className="text-slate-300 text-sm overflow-y-auto max-h-44 hide-scrollbar break-words leading-relaxed">
              {details}
            </p>
            {leadName && (
              <p className="mt-4 text-xs font-mono text-blue-300">
                Lead: {leadName}
              </p>
            )}
          </div>

          <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/5">
            <span className="text-[11px] font-mono text-slate-400">
              Click to flip back
            </span>
            <div className="flex items-center gap-3">
              {githubLink && (
                <a
                  href={githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${title} GitHub`}
                  className="text-white hover:text-[#06b6d4] transition"
                >
                  <Github className="w-5 h-5" />
                </a>
              )}
              {visitLink && (
                <a
                  href={visitLink}
                  target={visitLink.startsWith("/") ? "_self" : "_blank"}
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${title} Live link`}
                  className="text-white hover:text-[#06b6d4] transition"
                >
                  <Globe className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
