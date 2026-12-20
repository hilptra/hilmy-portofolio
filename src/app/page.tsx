import { Hero } from "@/components/hero/hero";
import { navItems, type SurfaceTone } from "@/data/navigation";

const surfaceClass: Record<SurfaceTone, string> = {
  dark: "surface-dark",
  light: "surface-light",
};

// The Hero is final for this phase. The remaining sections are structural
// placeholders that establish the dark/light rhythm and keep every navigation
// target valid; their content is built in later phases.
export default function Home() {
  return (
    <>
      <Hero />

      {navItems
        .filter((item) => item.id !== "home")
        .map((item, index) => (
          <section
            key={item.id}
            id={item.id}
            aria-label={item.label}
            className={surfaceClass[item.surface]}
          >
            <div className="container-page section-space min-h-[60svh]">
              <p className="font-mono text-caption uppercase text-muted">
                {String(index + 2).padStart(2, "0")} / {item.label} — placeholder
              </p>
            </div>
          </section>
        ))}
    </>
  );
}
