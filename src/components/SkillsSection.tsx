import { lazy, Suspense, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { type CarouselNavigation } from "@/components/CircularCarousel";
import { techIcons } from "@/data/techIcons";
import TechGlyph from "@/components/TechGlyph";
import SectionHeader from "@/components/SectionHeader";
import { useNearViewport } from "@/hooks/useNearViewport";
import { skills, type SkillLevel } from "@/data/skills";

// Re-exported with the item type filled in, since lazy() loses the component's generic.
const CircularCarousel = lazy(async () => {
  const module = await import("@/components/CircularCarousel");
  return { default: module.default<(typeof items)[number]> };
});

const levelColors: Record<SkillLevel, string> = {
  Experienced: "text-primary",
  Comfortable: "text-accent",
  Familiar: "text-muted-foreground",
  Learning: "text-muted-foreground",
};

// The carousel uses title and subtitle for each card's accessible name and caption.
const items = skills.map(skill => ({
  ...skill, title: skill.name, subtitle: `${skill.category} · ${skill.level}`,
}));

/**
 * "My Tech Stack": every technology on a rotating 3D ring, with previous/next buttons and a pause
 * button. The carousel code is loaded only when the section gets close to the viewport.
 */
const SkillsSection = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const near = useNearViewport(sceneRef);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const navigationRef = useRef<CarouselNavigation | null>(null);
  return (
    <section id="skills" className="overflow-hidden py-20 md:py-28">
      <div className="container mx-auto px-4 md:px-8">
        <SectionHeader eyebrow="Skills & Technologies" title="My Tech Stack" className="text-center mb-16" />

      </div>
        <div className="mx-auto w-full md:px-8 2xl:max-w-[1400px]">
          <div id="tech-stack-carousel" className="relative isolate overflow-hidden">
            <div ref={sceneRef} className="relative h-[350px] sm:h-[440px] lg:h-[480px]">
              <Suspense fallback={null}>
              {near && <CircularCarousel
                items={items}
                preset="cylinder"
                intro="rise"
                cardWidth={220}
                aspectRatio={1}
                gap={32}
                minScale={0.72}
                className="tech-stack-ring"
                speed={10}
                tilt={-5}
                perspective={2500}
                cullBackfaces
                showRearCards
                innerShade={0.85}
                captions
                paused={paused}
                navigationRef={navigationRef}
                ariaLabel="All technologies"
                fadeColor="hsl(var(--background))"
                depthFade={0.3}
                cornerRadius={20}
                renderItem={skill => (
                  <div className="flex flex-col items-center justify-center gap-4 rounded-[20px] border border-primary/25 bg-card p-5 text-center shadow-[inset_0_1px_0_hsl(var(--foreground)/0.06),0_12px_32px_hsl(var(--background)/0.35)]">
                    <span className="flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/15 bg-secondary/60">
                      <TechGlyph def={techIcons[skill.name]} size={48} />
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-foreground">{skill.name}</p>
                      <span className={`mt-1 block text-sm font-medium ${levelColors[skill.level]}`}>{skill.level}</span>
                    </div>
                  </div>
                )}
              />}
              </Suspense>
            </div>
            <div className="relative flex items-center justify-center gap-3 px-4 py-4">
              <button type="button" aria-label="Previous technology" onClick={() => navigationRef.current?.previous()} className="glass flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:border-primary/50 hover:text-primary">
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              {!reducedMotion && (
                <button type="button" aria-label={paused ? "Play carousel" : "Pause carousel"} onClick={() => setPaused(value => !value)} className="glass flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:border-primary/50 hover:text-primary">
                  {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                </button>
              )}
              <button type="button" aria-label="Next technology" onClick={() => navigationRef.current?.next()} className="glass flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:border-primary/50 hover:text-primary">
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">Swipe or drag to explore · Use the arrows to browse</p>
        </div>
    </section>
  );
};

export default SkillsSection;
