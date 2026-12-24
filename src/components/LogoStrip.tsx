import { motion } from "framer-motion";
import LogoLoop from "@/components/LogoLoop";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { LogoItem } from "@/components/LogoLoop";
import { profile } from "@/data/profile";

const logos: LogoItem[] = profile.clients.map(client => ({
  node: <span className="font-display font-semibold">{client.name}</span>,
  href: client.href,
  ariaLabel: client.name,
}));

/** "Trusted By" band: client names scrolling in a loop, each linking to the client's site. */
const LogoStrip = () => {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <section className="relative overflow-hidden border-y border-border/40 bg-card py-16">
      <motion.p initial={reducedMotion ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
        className="mb-10 text-center text-sm uppercase tracking-widest text-muted-foreground">
        Trusted By
      </motion.p>
      <LogoLoop logos={logos} direction="left" speed={60} gap={64} logoHeight={22}
        hoverSpeed={0} scaleOnHover fadeOut fadeOutColor="hsl(var(--card))"
        ariaLabel="Clients I have worked with" />
    </section>
  );
};

export default LogoStrip;
