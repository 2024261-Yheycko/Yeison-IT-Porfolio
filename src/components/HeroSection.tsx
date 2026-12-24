import { lazy, Suspense, useRef } from "react";
import {
  ArrowRight,
  Download,
  Github,
  Instagram,
  Linkedin,
  Mail,
} from "lucide-react";
import { images } from "@/data/images";

import { profile } from "@/data/profile";
import TextRoll from "@/components/TextRoll";
import { useIdleMount } from "@/hooks/useIdleMount";
import { useSectionActive } from "@/hooks/useSectionActive";
import { useScenePolicy } from "@/hooks/useScenePolicy";
import { useTextCycle } from "@/hooks/useTextCycle";

const GLITCH_COLORS = ["#244652", "#248eaa", "#00b7ff", "#369e8b"];
const roles = profile.heroPairs.map(pair => pair.role);
const phrases = profile.heroPairs.map(pair => pair.phrase);

const LetterGlitch = lazy(() => import("@/components/LetterGlitch"));
const GlobeNetwork = lazy(() => import("@/components/GlobeNetwork"));

// Real brand colors: GitHub's white mark (its official dark-surface variant),
// LinkedIn blue (#0A66C2), Instagram pink (#E4405F).
const socialLinks = [
  { label: "Email", href: profile.emailUrl, icon: Mail, color: undefined },
  { label: "GitHub", href: profile.github, icon: Github, color: "#ffffff" },
  { label: "LinkedIn", href: profile.linkedin, icon: Linkedin, color: "#0A66C2" },
  { label: "Instagram", href: profile.instagram, icon: Instagram, color: "#E4405F" },
];

/** How long each heading pair stays on screen before rolling to the next one. */
const HERO_CYCLE_MS = 4000;

/**
 * The first screen: name, a rotating role and pitch, call-to-action buttons and social links,
 * over a letter-glitch background with a rotating globe on the right.
 *
 * The canvases are lazy-loaded and only mount once the browser is idle, so the text paints first.
 * `data-animation-active` lets the CSS pause the glowing orbs and the text roll while the hero is
 * off screen or the device is in low-power mode.
 */
const HeroSection = () => {
  const sceneReady = useIdleMount();
  const staticScene = useScenePolicy();
  const sectionRef = useRef<HTMLElement>(null);
  const active = useSectionActive(sectionRef);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cycle = useTextCycle(headingRef, profile.heroPairs.length, HERO_CYCLE_MS);
  return (
    <section
      ref={sectionRef}
      data-animation-active={active && !staticScene}
      id="home"
      className="relative isolate min-h-screen flex items-center justify-center overflow-hidden"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        <Suspense fallback={null}>
          {sceneReady && <LetterGlitch
            staticScene={staticScene}
            glitchColors={GLITCH_COLORS}
            backgroundColor="hsl(var(--background))"
            glitchSpeed={50}
            smooth
            centerVignette
            outerVignette={false}
          />}
        </Suspense>
      </div>
      <div
        aria-hidden="true"
        // Darkens the glitch letters behind the copy so the muted text keeps at least 4.5:1 contrast.
        className="hero-text-scrim absolute inset-0 pointer-events-none"
      />

      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/10 blur-3xl animate-glow-pulse" />
      <div
        className="absolute bottom-1/3 right-1/4 w-48 h-48 rounded-full bg-accent/10 blur-3xl animate-glow-pulse"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="relative z-10 mx-auto w-full max-w-screen-2xl px-6 sm:px-8 lg:px-12 pt-28 pb-20 lg:py-32">
        <div className="grid grid-cols-1 items-center lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-16">
          {/* Text — Left */}
          <div
            className="contents text-center lg:block lg:min-w-0 lg:text-left"
          >
            <span
              className="order-1 justify-self-center inline-flex items-center gap-3 rounded-full border border-primary/20 bg-background/40 px-4 py-2 text-primary text-sm font-semibold tracking-widest uppercase mb-4 backdrop-blur-sm"
            >
              <img
                {...images.logo}
                sizes="24px"
                alt=""
                className="h-6 w-6 object-contain"
              />
              Based in Dublin
            </span>

            <h1
              ref={headingRef}
              className="hero-heading order-3 min-w-0 text-left font-display text-[clamp(2.25rem,4vw,4.5rem)] font-bold leading-tight mb-6"
            >
              <span className="sr-only">Yeison Quinteros Guaman, Computing and IT student in Dublin</span>
              <TextRoll phrases={roles} cycle={cycle} wordRoll tone="white" className="hero-role" />
              <TextRoll phrases={phrases} cycle={cycle} wordRoll delay={250} className="hero-phrase mt-2" />
            </h1>

            <p
              className="order-4 text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto lg:mx-0 mb-10 leading-relaxed"
            >
              I build web, mobile and database projects, and I'm developing my skills in networking, systems and cybersecurity.
            </p>

            <div
              className="order-5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-4 mb-6"
            >
              <a
                href="#projects"
                className="gradient-btn text-primary-foreground px-8 py-3.5 rounded-xl font-semibold w-full sm:w-auto flex items-center justify-center gap-2 transition-transform hover:scale-105"
              >
                View Projects <ArrowRight size={18} />
              </a>
              <a
                href="#contact"
                className="glass px-8 py-3.5 rounded-xl font-semibold text-foreground flex items-center gap-2 hover:border-primary/50 transition-all duration-300"
              >
                <Mail size={18} /> Contact Me
              </a>
              <a
                href={profile.cv}
                download
                className="glass px-8 py-3.5 rounded-xl font-semibold text-foreground flex items-center gap-2 hover:border-primary/50 transition-all duration-300"
              >
                <Download size={18} /> Download CV
              </a>
            </div>

            <div
              className="order-6 flex items-center justify-center lg:justify-start gap-3"
            >
              {socialLinks.filter(link => link.href).map(({ label, href, icon: Icon, color }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    href.startsWith("http") ? "noopener noreferrer" : undefined
                  }
                  aria-label={`Open ${label}`}
                  title={label}
                  style={color ? { color } : undefined}
                  className={`glass flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg ${
                    color
                      ? "hover:border-current/60"
                      : "text-muted-foreground hover:border-primary/50 hover:text-primary"
                  }`}
                >
                  <Icon size={19} />
                </a>
              ))}
            </div>
          </div>

          {/* Personal logo — Right */}
          <div
            className="relative z-10 order-2 mb-6 justify-self-center lg:order-none lg:mb-0 lg:justify-self-end"
          >
            <div className="relative isolate aspect-square w-[17.5rem] sm:w-[22.5rem] xl:w-[30rem]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[15%] -z-10"
                style={{ background: "radial-gradient(circle, hsl(var(--background) / 0.98) 0%, hsl(var(--background) / 0.9) 35%, transparent 70%)" }}
              />
              <Suspense fallback={null}>
                {sceneReady && <GlobeNetwork staticScene={staticScene} />}
              </Suspense>
              <img
                {...images.logo}
                sizes="(min-width: 1280px) 192px, (min-width: 640px) 144px, 112px"
                fetchPriority="high"
                alt={`${profile.name} logo`}
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-2/5 -translate-x-1/2 -translate-y-1/2 object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
