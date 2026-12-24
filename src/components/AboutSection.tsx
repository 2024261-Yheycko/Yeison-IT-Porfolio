import { useRef } from "react";
import { useSectionActive } from "@/hooks/useSectionActive";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { BriefcaseBusiness, GraduationCap, Languages, MapPin } from "lucide-react";
import type { PointerEvent } from "react";
import { images } from "@/data/images";
import { profile } from "@/data/profile";
import SectionHeader from "@/components/SectionHeader";

const factIcons = {
  location: MapPin,
  education: GraduationCap,
  freelance: BriefcaseBusiness,
  languages: Languages,
};

/** Total tilt range of the photo in degrees, from one edge of the photo to the other. */
const PHOTO_TILT_DEG = 8;

/**
 * About me: photo with a gentle 3D tilt that follows the mouse, a short bio and four quick facts
 * (location, studies, availability, languages).
 */
const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const active = useSectionActive(sectionRef);
  const reducedMotion = usePrefersReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 120, damping: 20 });
  const springY = useSpring(rotateY, { stiffness: 120, damping: 20 });
  const { about } = profile;

  // Mouse and pen only: on touch the tilt would fight with scrolling.
  const tiltPhoto = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    rotateX.set(-((event.clientY - rect.top) / rect.height - 0.5) * PHOTO_TILT_DEG);
    rotateY.set(((event.clientX - rect.left) / rect.width - 0.5) * PHOTO_TILT_DEG);
  };
  const resetTilt = () => { rotateX.set(0); rotateY.set(0); };

  return (
    <section ref={sectionRef} id="about" aria-labelledby="about-heading" className="section-padding">
      <div className="container mx-auto">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.6 }}
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto w-full max-w-[17rem] sm:max-w-sm"
            style={{ perspective: 1000 }}
            onPointerMove={tiltPhoto}
            onPointerLeave={resetTilt}
          >
            <motion.div
              // Slow float, paused while the section is off screen.
              animate={reducedMotion || !active ? { y: 0 } : { y: [0, -5, 0] }}
              transition={reducedMotion || !active ? { duration: 0 } : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.div
                whileHover={reducedMotion ? undefined : { scale: 1.025 }}
                whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                transition={{ type: "spring", stiffness: 180, damping: 20 }}
                className="overflow-hidden rounded-3xl border-2 border-primary/40 bg-card shadow-[0_0_32px_hsl(var(--primary)/0.15)] transition-[border-color,box-shadow] duration-300 hover:border-primary/70 hover:shadow-[0_0_44px_hsl(var(--primary)/0.28)]"
                style={{ rotateX: reducedMotion ? 0 : springX, rotateY: reducedMotion ? 0 : springY }}
              >
                <img
                  {...images.profile}
                  sizes="(min-width: 640px) 384px, (min-width: 336px) 272px, calc(100vw - 64px)"
                  loading="lazy"
                  decoding="async"
                  alt={about.photoAlt}
                  className="aspect-[4/5] w-full object-cover"
                />
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.6 }}
            viewport={{ once: true, amount: 0.15 }}
            className="min-w-0"
          >
            <SectionHeader eyebrow={about.label} title={about.heading} id="about-heading" titleClassName="mb-6" animate={false} />
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              {about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {about.facts.map((fact, index) => {
                const Icon = factIcons[fact.icon];
                return (
                  <motion.div
                    key={fact.icon}
                    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : index * 0.08 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={reducedMotion ? undefined : { y: -4 }}
                    className="glass rounded-xl p-4 hover:border-primary/60 hover:shadow-[0_0_20px_hsl(var(--primary)/0.15)] transition-[border-color,box-shadow] duration-300"
                  >
                    <Icon size={22} aria-hidden="true" className="mb-3 text-primary" />
                    {fact.icon === "education" && (
                      <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[10px] font-semibold leading-tight tracking-wide text-amber-200">
                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                        {about.educationStatus}
                      </span>
                    )}
                    <p className="text-sm font-medium leading-relaxed">{fact.text}</p>
                  </motion.div>
                );
              })}
            </div>

          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
