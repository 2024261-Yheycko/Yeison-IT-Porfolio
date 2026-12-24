import type { Project } from "@/data/projects";

/** Props for {@link ProjectPreview}. */
export interface ProjectPreviewProps {
  project: Project;
}

/**
 * The website screenshot at the top of a project card. `sizes` matches the project grid's
 * column widths so the browser picks the 480 or 960 px file that fits.
 */
export default function ProjectPreview({ project }: ProjectPreviewProps) {
  return <div className="project-preview">
    <img
      {...project.image}
      loading="lazy"
      decoding="async"
      sizes="(min-width: 1536px) 417px, (min-width: 1280px) calc((100vw - 150px) / 3), (min-width: 768px) calc((100vw - 108px) / 2), calc(100vw - 66px)"
      alt={`${project.title} website screenshot`}
      className="project-screenshot"
    />
  </div>;
}
