import { ArrowUpRight } from "lucide-react";
import { ProjectStage } from "../components/mockups/ProjectMockup";
import { Reveal } from "../components/Reveal";
import { projects } from "../data/projects";

export function SelectedWork() {
  const gradientText =
    "bg-gradient-to-r from-sky-300 via-indigo-300 to-violet-400 bg-clip-text text-transparent";

  return (
    <section
      id="work"
      className="relative overflow-hidden bg-transparent"
    >
      <div className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28 lg:px-16">
        <Reveal>
          {/* <p className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] text-foam/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-gradient-to-br from-sky-400 to-violet-500" />
            Selected work
          </p> */}

          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="max-w-xl font-display text-5xl font-semibold leading-[0.95] tracking-[-0.045em] text-foam md:text-6xl">
              Work that speaks for{" "}
              <span className={gradientText}>itself.</span>
            </h2>

            <p className="max-w-sm text-sm leading-relaxed text-foam/75">
              Concept studies for the kinds of businesses Webshift is built to
              help. Not commissioned client work.
            </p>
          </div>
        </Reveal>

        <div className="mt-16 space-y-20 md:space-y-28">
          {projects.map((project, index) => (
            <Reveal key={project.slug}>
              <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group relative block lg:col-span-7 ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                  aria-label={`Visit ${project.name} live website`}
                >
                  {/* Project-specific glow, retained intentionally */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(closest-side,rgba(99,102,241,0.30),transparent)] opacity-60 transition-opacity duration-500 group-hover:opacity-100"
                  />

                  <div className="rounded-2xl ring-1 ring-white/10">
                    <ProjectStage
                      project={project}
                      priority={index === 0}
                    />
                  </div>
                </a>

                <div
                  className={`lg:col-span-5 ${
                    index % 2 === 1 ? "lg:order-1" : ""
                  }`}
                >
                  <p className="font-display text-sm">
                    <span className={gradientText}>{project.index}</span>{" "}
                    <span className="text-foam/40">
                      / {String(projects.length).padStart(2, "0")}
                    </span>
                  </p>

                  <h3 className="mt-3 font-display text-4xl font-semibold leading-none tracking-tight text-foam md:text-5xl">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-violet-300"
                    >
                      {project.name}
                    </a>
                  </h3>

                  <p className="mt-4 text-[12px] uppercase tracking-[0.16em] text-foam/50">
                    {project.industry} · {project.type}
                  </p>

                  <p className="mt-4 max-w-md text-base text-foam/75">
                    {project.summary}
                  </p>

                  <p className="mt-3 text-sm text-foam/50">
                    Focus: {project.focus}
                  </p>

                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm text-foam shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition hover:border-violet-400/50 hover:bg-white/10"
                  >
                    Visit live site

                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="text-violet-300 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                    />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}