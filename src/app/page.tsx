import { About } from "@/components/about/about";
import { Expertise } from "@/components/expertise/expertise";
import { Hero } from "@/components/hero/hero";
import { SelectedWorks } from "@/components/selected-works/selected-works";
import { navItems, type SurfaceTone } from "@/data/navigation";

const surfaceClass: Record<SurfaceTone, string> = {
  dark: "surface-dark",
  light: "surface-light",
};

// Hero, About, Expertise, and Selected Works are implemented. Remaining
// sections stay as structural placeholders so every navigation target stays
// valid until their respective phases.
export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Expertise />
      <SelectedWorks />

      {navItems
        .filter(
          (item) =>
            item.id !== "home" &&
            item.id !== "about" &&
            item.id !== "expertise" &&
            item.id !== "work",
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
                {String(index + 5).padStart(2, "0")} / {item.label} — placeholder
              </p>
            </div>
          </section>
        ))}
    </>
  );
}
