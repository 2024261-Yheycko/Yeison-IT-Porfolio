import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { ArrowUpRight, X } from "lucide-react";
import BorderGlow from "@/components/BorderGlow";
import ProjectPreview from "@/components/ProjectPreview";
import SectionHeader from "@/components/SectionHeader";
import { projects } from "@/data/projects";
import type { Project } from "@/data/projects";

const GLOW_COLORS = ["#38bdf8", "#61dca3", "#0ea5e9"];
/** Tech tags shown on a card before the rest collapse into "+N more". */
const MAX_VISIBLE_TAGS = 6;
/** Hover opens a card only with a real mouse; on touch screens a tap does it instead. */
const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Props for {@link ProjectCard}. */
interface ProjectCardProps {
  project: Project;
  /** Position in the grid, used for ids and the staggered entrance. */
  index: number;
  /** Whether this card's details panel is showing. */
  open: boolean;
  /** Opens the card at the given index, or closes all cards with null. Only one card is open at a time. */
  setOpen: (index: number | null) => void;
  reducedMotion: boolean;
}

/**
 * One project: a screenshot that slides away to show the details (description, tech tags and a
 * link to the live site). Opens on hover with a mouse, on tap, or when it gets keyboard focus;
 * Enter or Space toggles it and Escape closes it.
 */
function ProjectCard({ project, index, open, setOpen, reducedMotion }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  // Set on pointerdown so a click doesn't count as keyboard focus. Otherwise the focus handler
  // would open the card and the click handler would close it again straight away.
  const pointerFocus = useRef(false);
  const panelId = `project-details-${index}`;
  const close = () => { setOpen(null); cardRef.current?.focus(); };

  return <motion.div
    initial={reducedMotion ? false : { opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.5, delay: reducedMotion ? 0 : index * 0.08, ease: "easeOut" }}
  >
    <BorderGlow
      backgroundColor="hsl(var(--card))"
      borderRadius={24}
      glowColor="195 90 60"
      colors={GLOW_COLORS}
      glowRadius={30}
      edgeSensitivity={30}
    >
      <article
        ref={cardRef}
        role="group"
        tabIndex={0}
        aria-label={`${project.title} project`}
        aria-describedby={`project-help-${index}`}
        aria-controls={panelId}
        aria-expanded={open}
        data-project-card={index}
        data-open={open}
        className="project-card"
        onPointerDown={() => { pointerFocus.current = true; }}
        onPointerEnter={event => { if (event.pointerType === "mouse" && canHover()) setOpen(index); }}
        onPointerLeave={() => { if (canHover() && !cardRef.current?.contains(document.activeElement)) setOpen(null); }}
        onFocusCapture={event => {
          if (!pointerFocus.current && !event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(index);
        }}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(null);
        }}
        onClick={event => {
          pointerFocus.current = false;
          if ((event.target as Element).closest("a, button, .project-details")) return;
          setOpen(open ? null : index);
        }}
        onKeyDown={event => {
          if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
          else if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault(); setOpen(open ? null : index);
          }
        }}
      >
        <span id={`project-help-${index}`} className="sr-only">Press Enter or Space to show or hide details. Press Escape to close.</span>
        <ProjectPreview project={project} />
        <div className="project-name-strip" aria-hidden="true">
          <span>{project.title}</span><ArrowUpRight size={20} />
        </div>
        <div id={panelId} className="project-details">
          <button type="button" aria-label={`Close ${project.title} details`} tabIndex={open ? 0 : -1}
            aria-hidden={!open} className="project-close" onClick={close}><X size={16} /></button>
          <p className="project-detail-step project-category" style={{ "--detail-delay": "0ms" } as CSSProperties}>{project.company}</p>
          <h3 className="project-detail-step project-title" style={{ "--detail-delay": "50ms" } as CSSProperties}>{project.title}</h3>
          {/* Scrollable regions are focusable by default in Chrome; the card itself is the tab stop. */}
          <div className="project-detail-body" tabIndex={-1}>
            <p className="project-detail-step project-description" style={{ "--detail-delay": "100ms" } as CSSProperties}>{project.description}</p>
            <div className="project-detail-step project-tags" style={{ "--detail-delay": "150ms" } as CSSProperties}>
              {project.tech.slice(0, MAX_VISIBLE_TAGS).map(tech => <span key={tech}>{tech}</span>)}
              {project.tech.length > MAX_VISIBLE_TAGS && <span>+{project.tech.length - MAX_VISIBLE_TAGS} more</span>}
            </div>
          </div>
          {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}
            aria-label={`Visit ${project.title}`} className="project-detail-step project-visit"
            style={{ "--detail-delay": "200ms" } as CSSProperties}>Visit site <ArrowUpRight size={15} /></a>}
        </div>
      </article>
    </BorderGlow>
  </motion.div>;
}

/** Featured Projects grid. Keeps track of which card is open and closes it on a click anywhere outside. */
export default function ProjectsSection() {
  const [open, setOpen] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (open === null) return;
    const outside = (event: PointerEvent) => {
      const card = sectionRef.current?.querySelector(`[data-project-card="${open}"]`);
      if (event.target instanceof Node && !card?.contains(event.target)) setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return <section ref={sectionRef} id="projects" className="py-20 md:py-28 projects-section">
    <div className="container mx-auto">
      <SectionHeader eyebrow="Portfolio" title="Featured Projects" className="text-center mb-16" />
      <div className="project-grid">
        {projects.map((project, index) => <ProjectCard key={project.title} project={project} index={index}
          open={open === index} setOpen={setOpen} reducedMotion={reducedMotion} />)}
      </div>
    </div>
  </section>;
}
