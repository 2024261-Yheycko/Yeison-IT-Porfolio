// App entry: loads the self-hosted fonts and global styles, then mounts React into #root.
import "./fonts.css";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
