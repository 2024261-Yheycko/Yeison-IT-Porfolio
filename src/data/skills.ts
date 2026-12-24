/** How well I know a technology, from strongest to weakest. */
export type SkillLevel = "Experienced" | "Comfortable" | "Familiar" | "Learning";

/** One technology in the tech stack carousel. */
export interface Skill {
  name: string;
  level: SkillLevel;
  category: string;
}

// `as const` keeps the exact names, so techIcons can require an icon for every one of them.
export const skills = [
  { name: "Java", level: "Comfortable", category: "Development" },
  { name: "Python", level: "Familiar", category: "Development" },
  { name: "JavaScript", level: "Comfortable", category: "Development" },
  { name: "HTML5", level: "Comfortable", category: "Development" },
  { name: "CSS3", level: "Comfortable", category: "Development" },
  { name: "Flutter", level: "Comfortable", category: "Mobile" },
  { name: "Dart", level: "Comfortable", category: "Mobile" },
  { name: "MySQL", level: "Comfortable", category: "Databases" },
  { name: "MongoDB", level: "Comfortable", category: "Databases" },
  { name: "Git & GitHub", level: "Comfortable", category: "Tools" },
  { name: "Linux", level: "Familiar", category: "Systems" },
  { name: "Windows", level: "Comfortable", category: "Systems" },
  { name: "Networking", level: "Comfortable", category: "Systems" },
  { name: "Wireshark", level: "Familiar", category: "Security" },
  { name: "Network Security", level: "Learning", category: "Security" },
] as const satisfies readonly Skill[];

/** The name of a technology listed in {@link skills}. */
export type SkillName = (typeof skills)[number]["name"];
