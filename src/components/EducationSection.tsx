import { motion } from "framer-motion";
import { GraduationCap, Award } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";

const education = [
  { title: "BSc (Hons) in Computing & IT", institution: "CCT College Dublin", period: "Year 3, ongoing", isCurrent: true },
];

const certifications = [
  { title: "Network & System Security", institution: "CCT College Dublin coursework", period: "Module" },
  { title: "Networking Technologies", institution: "CCT College Dublin coursework", period: "Module" },
  { title: "Cloud Computing Fundamentals", institution: "CCT College Dublin coursework", period: "Module" },
];

/** Degree and certifications in two columns, the current course marked as in progress. */
const EducationSection = () => {
  return (
    <section id="education" className="section-padding">
      <div className="container mx-auto">
        <SectionHeader eyebrow="Background" title="Education & Coursework" className="mb-14" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Education Column */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <GraduationCap size={20} className="text-primary" />
              </div>
              <h3 className="font-display text-xl font-bold">Education</h3>
            </div>
            <div className="space-y-4">
              {education.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative rounded-2xl border border-glass-border/30 bg-card/50 backdrop-blur-sm p-6 transition-all duration-300 hover:border-primary/40 overflow-hidden"
                >
                  {/* Hover glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                  <div className="relative z-10 flex flex-col sm:flex-row items-start justify-between gap-3">
                    <div className="min-w-0">
                      {item.isCurrent && (
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[10px] font-semibold leading-tight tracking-wide text-amber-200">
                          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                          {item.period}
                        </span>
                      )}
                      <h4 className="font-display font-bold text-foreground">{item.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{item.institution}</p>
                    </div>
                    {!item.isCurrent && (
                      <span className="shrink-0 text-xs text-muted-foreground whitespace-nowrap">{item.period}</span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Certifications Column */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Award size={20} className="text-primary" />
              </div>
              <h3 className="font-display text-xl font-bold">Coursework</h3>
            </div>
            <div className="space-y-4">
              {certifications.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative rounded-2xl border border-glass-border/30 bg-card/50 backdrop-blur-sm p-6 transition-all duration-300 hover:border-primary/40 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                  <div className="relative z-10 flex flex-col sm:flex-row items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-display font-bold text-foreground">{item.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{item.institution}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground whitespace-nowrap">{item.period}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EducationSection;
