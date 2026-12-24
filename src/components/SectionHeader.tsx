import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * The small uppercase label and big heading at the top of each section. Keeps the type scale
 * and spacing the same everywhere, and fades the header in the first time it scrolls into view.
 */

/** Props for {@link SectionHeader}. */
export interface SectionHeaderProps {
  /** Small uppercase label shown above the heading. */
  eyebrow?: string;
  /** The section heading, rendered as an h2. */
  title: string;
  /** id for the h2, so the section can point at it with aria-labelledby. */
  id?: string;
  /** "lg" for the main sections, "md" for the smaller headings in What I Do and Contact. */
  size?: "lg" | "md";
  /** Wrapper classes, mostly alignment and bottom margin. */
  className?: string;
  /** Extra classes for the h2, usually its bottom margin. */
  titleClassName?: string;
  /** Fade and slide in on first view. Off where the parent already animates. */
  animate?: boolean;
  /** Optional intro text under the heading. */
  children?: ReactNode;
}

const titleSize = { lg: "md:text-5xl", md: "md:text-4xl" } as const;

const SectionHeader = ({ eyebrow, title, id, size = "lg", className, titleClassName, animate = true, children }: SectionHeaderProps) => {
  const reducedMotion = usePrefersReducedMotion();
  const content = <>
    {eyebrow && <span className="text-primary text-sm font-semibold tracking-widest uppercase">{eyebrow}</span>}
    <h2 id={id} className={["font-display text-3xl font-bold", titleSize[size], eyebrow && "mt-3", titleClassName].filter(Boolean).join(" ")}>
      {title}
    </h2>
    {children}
  </>;

  if (!animate) return <div className={className}>{content}</div>;
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={className}
    >
      {content}
    </motion.div>
  );
};

export default SectionHeader;
