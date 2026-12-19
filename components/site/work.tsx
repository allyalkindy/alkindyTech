import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { projects, type Project } from "@/lib/projects"
import { Heading } from "./heading"
import { MoreLink } from "./more-link"

function ProjectCard({ project, large }: { project: Project; large: boolean }) {
  return (
    <a
      data-reveal
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`glass spot group flex flex-col rounded-[2rem] p-3 ${large ? "lg:col-span-3" : "lg:col-span-2"}`}
    >
      <div className="overflow-hidden rounded-[1.4rem] border border-white/10 bg-card">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-moss" />
          <span className="ml-3 truncate text-[11px] text-muted-foreground">
            {new URL(project.url).hostname.replace("www.", "")}
          </span>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden">
          <Image
            src={project.image}
            alt={`${project.title} website`}
            fill
            sizes={large ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
            className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.05]"
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-moss">
          {project.category}
          {project.place && <span className="text-muted-foreground"> · {project.place}</span>}
        </p>
        <h3 className="mt-2 flex items-start justify-between gap-3 font-serif text-2xl sm:text-3xl text-foreground">
          {project.title}
          <ArrowUpRight className="mt-1 h-6 w-6 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-moss" />
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
        <ul className="mt-auto flex flex-wrap gap-2 pt-5">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-foreground/80">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </a>
  )
}

export function Work() {
  return (
    <section id="work" className="py-24 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading eyebrow="Selected work" title="Real products for real" accent="organisations.">
          Every one of these is live. Open them and look around.
        </Heading>
        <div className="mt-14 grid gap-6 lg:grid-cols-6">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} large={i < 2} />
          ))}
        </div>
        <MoreLink href="/work">All our work</MoreLink>
      </div>
    </section>
  )
}
