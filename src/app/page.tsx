import { About } from "@/components/about/about";
import { Expertise } from "@/components/expertise/expertise";
import { Hero } from "@/components/hero/hero";
import { navItems, type SurfaceTone } from "@/data/navigation";

const surfaceClass: Record<SurfaceTone, string> = {
  dark: "surface-dark",
  light: "surface-light",
};

// Hero, About, and Expertise are implemented. The remaining sections are
// structural placeholders that preserve the hybrid dark/light rhythm and keep
// every navigation target valid until their respective phases.
export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Expertise />

      {navItems
        .filter(
          (item) =>
            item.id !== "home" &&
            item.id !== "about" &&
            item.id !== "expertise",
        )
        .map((item, index) => (
          <section
            key={item.id}
            id={item.id}
            aria-label={item.label}
            className={surfaceClass[item.surface]}
          >
            <div className="container-page section-space min-h-[60svh]">
              <p className="font-mono text-caption uppercase text-muted">
                {String(index + 4).padStart(2, "0")} / {item.label} — placeholder
              </p>
            </div>
          </section>
        ))}
    </>
  );
}
