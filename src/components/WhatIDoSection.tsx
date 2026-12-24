import { motion } from "framer-motion";
import { Globe, Code2, TrendingUp, Wrench } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";

const services = [
{
  num: "01",
  icon: Globe,
  title: "Networking & Security",
  description: "Subnetting, routing, VLANs and DHCP, with a growing focus on securing them",
  accent: "from-primary/20 to-accent/10",
  iconColor: "text-amber-400",
  iconBg: "bg-amber-400/10"
},
{
  num: "02",
  icon: Code2,
  title: "Software Development",
  description: "Java, Python, JavaScript and Flutter projects",
  accent: "from-accent/20 to-primary/10",
  iconColor: "text-emerald-400",
  iconBg: "bg-emerald-400/10"
},
{
  num: "03",
  icon: TrendingUp,
  title: "Databases",
  description: "MySQL and MongoDB design, queries and integration",
  accent: "from-primary/15 to-accent/10",
  iconColor: "text-primary",
  iconBg: "bg-primary/10"
},
{
  num: "04",
  icon: Wrench,
  title: "Linux, Windows & Virtualisation",
  description: "Setting up and managing virtual machines and networks",
  accent: "from-accent/15 to-primary/10",
  iconColor: "text-violet-400",
  iconBg: "bg-violet-400/10"
}];


/** "What I Do": the four services I offer, as numbered cards. */
const WhatIDoSection = () => {
  return (
    <section className="section-padding">
      <div className="container mx-auto">
        <SectionHeader title="What I Do" size="md" className="mb-12" titleClassName="mb-4">
          <p className="text-muted-foreground text-lg max-w-2xl">
            Combining technical expertise with a passion for creating seamless digital experiences.
          </p>
        </SectionHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {services.map((service, i) =>
          <motion.div
            key={service.num}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            whileHover={{ y: -4 }}
            className="group relative rounded-2xl border border-glass-border/30 bg-card/50 backdrop-blur-sm p-7 transition-all duration-300 hover:border-primary/40 overflow-hidden">

              {/* Gradient glow on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${service.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`} />

              <div className="relative z-10">
                <div className="flex items-start gap-4 mb-3">
                  


                  <div className={`w-10 h-10 rounded-xl ${service.iconBg} flex items-center justify-center mb-2`}>
                    <service.icon size={20} className={service.iconColor} />
                  </div>
                </div>
                <h3 className="font-display text-xl font-bold mb-2 text-foreground">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {service.description}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>);

};

export default WhatIDoSection;