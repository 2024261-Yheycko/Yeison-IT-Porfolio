import { profile } from "@/data/profile";
import { motion } from "framer-motion";
import { Briefcase, Download } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";

const experiences = [
  { role: "Sous Chef", company: "Lena Restaurant, Dublin", period: "2025 \u2013 2026", tasks: ["Led the kitchen team and daily operations", "Leadership, problem solving and working under pressure"] },
  { role: "Breakfast Chef", company: "Ann's Bakery, Dublin", period: "2024 \u2013 2025", tasks: ["Followed standard procedures and managed inventory", "Organisation, process compliance and communication"] },
  { role: "Chef de Partie", company: "Etto Restaurant, Dublin", period: "2021 \u2013 2023", tasks: ["Kept quality, hygiene and safety standards", "Attention to detail, responsibility and time management"] },
];

/** Work history as a vertical timeline, alternating sides on desktop, with a CV download at the end. */
const ExperienceSection = () => {
  return (
    <section id="experience" className="section-padding">
      <div className="container mx-auto max-w-3xl">
        <SectionHeader eyebrow="Career" title="Experience" className="text-center mb-16" />

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-5 md:left-1/2 top-0 bottom-0 w-px bg-border" />

          {experiences.map((exp, i) => (
            <motion.div
              key={exp.company}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className={`relative mb-12 pl-14 md:pl-0 md:w-1/2 ${
                i % 2 === 0 ? "md:pr-12 md:text-right" : "md:ml-auto md:pl-12"
              }`}
            >
              {/* Dot */}
              <div
                className={`absolute top-1 w-10 h-10 rounded-full glass flex items-center justify-center glow ${
                  i % 2 === 0
                    ? "left-0 md:left-auto md:-right-5"
                    : "left-0 md:-left-5"
                }`}
              >
                <Briefcase size={16} className="text-primary" />
              </div>

              <div className="glass rounded-xl p-6 gradient-border">
                <span className="text-xs text-primary font-semibold">
                  {exp.period}
                </span>
                <h3 className="font-display text-lg font-bold mt-1">
                  {exp.role}
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {exp.company}
                </p>
                <ul
                  className={`space-y-1.5 ${i % 2 === 0 ? "md:text-right" : ""}`}
                >
                  {exp.tasks.map((task) => (
                    <li key={task} className="text-sm text-muted-foreground">
                      {task}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}

        </div>

        {/* Download CV CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-4 text-center"
        >
          <motion.a
            href={profile.cv}
            download
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
          >
            <Download size={18} />
            Download Full CV
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default ExperienceSection;
