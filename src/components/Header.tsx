import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { images } from "@/data/images";
import { profile } from "@/data/profile";
import { prefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const navLinks = [
{ label: "Home", href: "#home" },
{ label: "About", href: "#about" },
{ label: "Skills", href: "#skills" },
{ label: "Projects", href: "#projects" },
{ label: "Education", href: "#education" },
{ label: "Experience", href: "#experience" },
{ label: "Contact", href: "#contact" }];


/**
 * Fixed top bar with the logo, section links and CV download. It turns into a floating rounded
 * bar once the page scrolls, and on small screens the links move into a toggle menu that closes
 * with Escape or when the window grows to desktop width.
 */
const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  // Links scroll in JS rather than relying on the default jump, so the mobile menu can close
  // first and focus moves to the section for keyboard and screen reader users.
  const navigateToSection = (href: string) => {
    setMobileOpen(false);
    const section = document.querySelector<HTMLElement>(href);
    if (section) {
      if (window.location.hash !== href) window.history.pushState(null, "", href);
      // Scroll after the menu has closed, including when selecting the current hash again.
      window.requestAnimationFrame(() => {
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
        section.scrollIntoView({
          block: "start",
          behavior: prefersReducedMotion() ? "instant" : "smooth",
        });
      });
    }
  };

  return (
    <motion.header
      onKeyDown={(event) => {
        if (event.key === "Escape" && mobileOpen) {
          setMobileOpen(false);
          toggleRef.current?.focus();
        }
      }}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed left-0 right-0 z-50 mx-auto border transition-all duration-300 ${
        scrolled || mobileOpen
          ? "top-3 w-[calc(100%-2rem)] max-w-7xl rounded-2xl border-border/60 bg-background/80 shadow-xl backdrop-blur-xl sm:top-4"
          : "top-0 w-full max-w-screen-2xl border-transparent bg-transparent"
      }`}
    >

      <div className={`grid grid-cols-[1fr_auto] items-center gap-4 px-6 py-3 sm:px-8 lg:grid-cols-[1fr_auto_1fr] ${scrolled || mobileOpen ? "lg:px-6" : "lg:px-12 lg:py-6"}`}>
        <a href="#home" aria-label={`${profile.name} — Home`} className="flex w-fit items-center">
          <img {...images.logo} sizes="63px" alt="" className="h-12 w-auto" />
        </a>

        {/* Desktop nav */}
        <nav aria-label="Primary" className={`hidden lg:flex items-center gap-1 rounded-2xl px-2 py-1.5 transition-colors duration-300 ${scrolled ? "bg-transparent" : "bg-background/70"}`}>
          {navLinks.map((link) =>
          <a
            key={link.href}
            href={link.href}
            onClick={(event) => {
              event.preventDefault();
              navigateToSection(link.href);
            }}
            className="rounded-lg px-3 py-2 text-base font-medium text-foreground/90 hover:bg-foreground/5 hover:text-primary transition-colors duration-200">

              {link.label}
            </a>
          )}
        </nav>

        <a
          href={profile.cv}
          download
          className="gradient-btn hidden justify-self-end rounded-xl px-5 py-2.5 text-base font-semibold text-primary-foreground transition-transform hover:scale-105 lg:block"
        >
          Download CV
        </a>

        {/* Mobile toggle */}
        <button
          ref={toggleRef}
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden justify-self-end min-h-11 min-w-11 flex items-center justify-center text-foreground">

          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile nav */}
        {mobileOpen &&
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="lg:hidden rounded-b-2xl border-t border-border/50 bg-background/95 max-h-[calc(100dvh-112px)] overflow-y-auto overscroll-contain">

            <div className="flex flex-col items-stretch gap-2 px-4 py-4">
              {navLinks.map((link) =>
            <a
              key={link.href}
              href={link.href}
              onClick={(event) => {
                event.preventDefault();
                navigateToSection(link.href);
              }}
              className="text-base font-medium text-muted-foreground hover:text-primary transition-colors min-h-11 flex items-center justify-center">

                  {link.label}
                </a>
            )}
              <a
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                navigateToSection("#contact");
              }}
              className="gradient-btn text-primary-foreground px-6 py-3 rounded-lg text-base font-semibold text-center">

                Hire Me
              </a>
            </div>
        </nav>
        }
    </motion.header>);

};

export default Header;
