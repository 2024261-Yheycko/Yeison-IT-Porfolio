import { useEffect } from "react";
import { Link } from "react-router-dom";
import { profile } from "@/data/profile";

const NOT_FOUND_TITLE = `Page not found | ${profile.name}`;

/**
 * Shown for any route other than "/". The host serves index.html for every path, so this
 * page returns HTTP 200; the noindex tag keeps search engines from indexing those URLs.
 */
const NotFound = () => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = NOT_FOUND_TITLE;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => {
      document.title = previousTitle;
      robots.remove();
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Error 404</p>
        <h1 className="mt-3 font-display text-4xl font-bold">Page not found</h1>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          The page you're looking for doesn't exist or may have moved. Head back to the homepage
          to see my work and get in touch.
        </p>
        <Link
          to="/"
          className="gradient-btn mt-8 inline-flex rounded-xl px-6 py-3 font-semibold text-primary-foreground"
        >
          Back to the homepage
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
