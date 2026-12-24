import { images } from "@/data/images";

/** A card in the Featured Projects grid. */
export interface Project {
  title: string;
  company: string;
  url: string;
  description: string;
  /** Tech tags; the first six show on the card, the rest are counted as "+N more". */
  tech: string[];
  /** Screenshot from npm run screenshots (480 and 960 px WebP). */
  image: (typeof images)[keyof typeof images];
}

/** In display order. URLs live in sites.ts. */
export const projects: Project[] = [
  { title: "Full Stack Application", company: "Java project", url: "", description: "A complete application with MVC architecture, database design and a functional prototype.", tech: ["Java", "SQL", "MVC"], image: images.pokedex },
  { title: "Flutter Multiplatform Apps", company: "Mobile", url: "", description: "Screens, navigation and responsive prototypes for mobile, web and desktop.", tech: ["Flutter", "Dart", "Android Studio"], image: images.itzig },
  { title: "Java Backend", company: "Server side", url: "", description: "Authentication, sessions, SQL integration and functional endpoints.", tech: ["Java", "JSP/Servlets", "JDBC"], image: images.guestgrove },
  { title: "Network Design Labs", company: "Networking", url: "", description: "Router and switch configuration, VLANs, DHCP, subnetting and troubleshooting in simulation.", tech: ["Packet Tracer", "VLANs", "Routing"], image: images.networks },
  { title: "Virtual Machine Labs", company: "Systems", url: "", description: "Linux users, permissions and processes, Windows configuration, snapshots and virtual networks.", tech: ["Linux", "Windows", "VirtualBox"], image: images.systems },
  { title: "MongoDB Database", company: "Databases", url: "", description: "Document modelling, CRUD operations and initial integration with applications.", tech: ["MongoDB", "Compass"], image: images.mongo },
];

