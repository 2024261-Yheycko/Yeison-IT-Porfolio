import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import { SECTION_PLACEHOLDER_ATTR, useScrollToHashOnLoad } from "@/hooks/useScrollToHashOnLoad";

const AboutSection = lazy(() => import("@/components/AboutSection"));
const WhatIDoSection = lazy(() => import("@/components/WhatIDoSection"));
const SkillsSection = lazy(() => import("@/components/SkillsSection"));
const ProjectsSection = lazy(() => import("@/components/ProjectsSection"));
const EducationSection = lazy(() => import("@/components/EducationSection"));
const ExperienceSection = lazy(() => import("@/components/ExperienceSection"));
const ContactSection = lazy(() => import("@/components/ContactSection"));
const Footer = lazy(() => import("@/components/Footer"));

/**
 * Wraps a lazy section in Suspense. The placeholder keeps the section's id so nav links work
 * while it loads, and reserves height so the page doesn't jump as sections arrive.
 */
function LazySection({ id, children }: { id?: string; children: ReactNode }) {
  const placeholder = <div id={id} aria-hidden="true" className="min-h-[600px]" {...{ [SECTION_PLACEHOLDER_ATTR]: "" }} />;
  return <Suspense fallback={placeholder}>{children}</Suspense>;
}

/** The one-page portfolio: the hero renders immediately, everything below it is code-split. */
const Index = () => {
  useScrollToHashOnLoad();
  return (
    <div className="min-h-screen bg-background">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <LazySection id="about"><AboutSection /></LazySection>
        <LazySection><WhatIDoSection /></LazySection>
        <LazySection id="skills"><SkillsSection /></LazySection>
        <LazySection id="projects"><ProjectsSection /></LazySection>
        <LazySection id="education"><EducationSection /></LazySection>
        <LazySection id="experience"><ExperienceSection /></LazySection>
        <LazySection id="contact"><ContactSection /></LazySection>
      </main>
      <LazySection><Footer /></LazySection>
    </div>
  );
};

export default Index;
