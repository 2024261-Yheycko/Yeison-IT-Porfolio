import { lazy, Suspense, useRef } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  Linkedin,
  Github,
  Instagram,
  ArrowRight,
} from "lucide-react";

import { useNearViewport } from "@/hooks/useNearViewport";
import { useScenePolicy } from "@/hooks/useScenePolicy";
import { profile } from "@/data/profile";
import SectionHeader from "@/components/SectionHeader";

const MicroSlats = lazy(() => import("@/components/MicroSlats"));

/** Shared look for the email, phone and social tiles. */
const contactLinkClass = "flex items-center gap-3 rounded-2xl border border-border bg-secondary px-5 py-4 text-muted-foreground transition-colors hover:text-foreground";

/**
 * Contact card with email, phone and social links over the animated slats background. The WebGL
 * background only loads when the card gets close to the viewport. Low-power devices get a plain
 * CSS version instead.
 */
const ContactSection = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const near = useNearViewport(sceneRef);
  const staticScene = useScenePolicy();
  return (
    <section id="contact" className="section-padding">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative isolate overflow-hidden glass-strong rounded-3xl p-5 sm:p-8 md:p-14 gradient-border"
        >
          <div ref={sceneRef} aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
            <Suspense fallback={null}>
              {staticScene ? <div className="absolute inset-0 bg-[#1E293B]" />
               : near && <MicroSlats
                preset="swell"
                color="hsl(197 100% 50%)"
                glintColor="#ffffff"
                backgroundColor="transparent"
                slatWidth={10}
                slatHeight={25}
                gap={3}
                roundness={0.75}
                interactive
                intro
              />}
            </Suspense>
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-card/80 lg:bg-transparent lg:bg-[linear-gradient(to_right,hsl(var(--card)/0.9)_0%,transparent_100%)]"
          />
          <div className="relative z-10 max-w-2xl lg:max-w-[70%]">
            <div>
              <SectionHeader eyebrow="Get In Touch" title="Let's Work Together" size="md" titleClassName="mb-4" animate={false} />
              <p className="text-muted-foreground leading-relaxed mb-8">
                Have a project in mind, a question, or just want to say hello?
                Feel free to reach out — I'm always open to discussing new
                opportunities.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                <a
                  href={profile.emailUrl}
                  aria-label={`Email ${profile.email}`}
                  title="Send email"
                  className={contactLinkClass}
                >
                  <Mail size={18} className="shrink-0 text-primary" />{" "}
                  <span className="min-w-0 break-all">{profile.email}</span>
                </a>
                <a
                  href={profile.phoneUrl}
                  aria-label={`Call ${profile.phone}`}
                  title="Call phone number"
                  className={contactLinkClass}
                >
                  <Phone size={18} className="shrink-0 text-accent" /> {profile.phone}
                </a>
                {profile.linkedin && (<a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open LinkedIn profile"
                  title="Open LinkedIn"
                  className={contactLinkClass}
                >
                  <Linkedin size={18} className="text-[#0A66C2]" />{" "}
                  LinkedIn
                </a>)}
                {profile.github && (<a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open GitHub profile"
                  title="Open GitHub"
                  className={contactLinkClass}
                >
                  <Github size={18} className="text-foreground" /> GitHub
                </a>)}
                {profile.instagram && (<a
                  href={profile.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Instagram profile"
                  title="Open Instagram"
                  className={contactLinkClass}
                >
                  <Instagram size={18} className="text-[#E4405F]" />{" "}
                  Instagram
                </a>)}
              </div>

              <a
                href={profile.emailUrl}
                className="mt-8 inline-flex gradient-btn text-primary-foreground px-6 py-3.5 rounded-xl font-semibold items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
              >
                <ArrowRight size={18} /> Email Me Directly
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
