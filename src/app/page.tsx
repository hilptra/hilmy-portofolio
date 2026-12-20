import { About } from "@/components/about/about";
import { Expertise } from "@/components/expertise/expertise";
import { Hero } from "@/components/hero/hero";
import { Journey } from "@/components/journey/journey";
import { SelectedWorks } from "@/components/selected-works/selected-works";
import { navItems, type SurfaceTone } from "@/data/navigation";

const surfaceClass: Record<SurfaceTone, string> = {
  dark: "surface-dark",
  light: "surface-light",
};

// Hero, About, Expertise, Selected Works, and Journey are implemented.
// Contact remains a structural placeholder until Phase 2.5.
export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Expertise />
      <SelectedWorks />
      <Journey />

      {navItems
        .filter(
          (item) =>
            item.id !== "home" &&
            item.id !== "about" &&
            item.id !== "expertise" &&
            item.id !== "work" &&
            item.id !== "journey",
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
                {String(index + 6).padStart(2, "0")} / {item.label} — placeholder
              </p>
            </div>
          </section>
        ))}
    </>
  );
}
