/** Personal details and copy used across the site. An empty social link is hidden. */
export const profile = {
  name: "Yeison Quinteros Guaman",
  email: "yheycko@gmail.com",
  emailUrl: "mailto:yheycko@gmail.com",
  phone: "+353 85 177 5211",
  phoneUrl: "tel:+353851775211",
  github: "https://github.com/2024261-Yheycko" as string,
  instagram: "https://www.instagram.com/YHEISON_QUINTEROS" as string,
  linkedin: "https://www.linkedin.com/in/yeison-quinteros-guaman" as string,
  cv: "/cv.pdf",
  heroPairs: [
    { role: "Computing & IT Student", phrase: "Let's build secure software" },
    { role: "Trainee Developer", phrase: "Java, Flutter and the web" },
    { role: "Cybersecurity Learner", phrase: "Networks, Linux and defence" },
  ],
  clients: [] as { name: string; href: string }[],
  about: {
    label: "ABOUT ME",
    heading: "A bit about me",
    photoAlt: "Yeison Quinteros Guaman",
    educationStatus: "Year 3, ongoing",
    paragraphs: [
      "I'm Yeison, a Computing & IT student in Dublin with hands-on coursework in web development, object-oriented programming, databases, networking, Linux, Windows and virtualisation.",
      "I want to move into cybersecurity, and I'm building on my networking and systems foundations to get there.",
      "Before and during my studies I worked in professional kitchens, up to Sous Chef, where I learned to lead, stay organised and work calmly under pressure.",
    ],
    facts: [
      { icon: "location", text: "Dublin, Ireland" },
      { icon: "education", text: "BSc (Hons) in Computing & IT, CCT College" },
      { icon: "freelance", text: "Looking for an IT or security internship" },
      { icon: "languages", text: "Spanish (native) + Quechua + English" },
    ],
  },
} as const;
